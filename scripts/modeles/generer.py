"""Fabrique tous les modèles à télécharger dans public/modeles/.

Usage : python3 scripts/modeles/generer.py   (détails dans README.md)
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from openpyxl import load_workbook

sys.path.insert(0, str(Path(__file__).parent))
import excel  # noqa: E402
import word  # noqa: E402

OUT = Path(__file__).resolve().parents[2] / "public" / "modeles"
XCU = """<?xml version="1.0" encoding="UTF-8"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry" xmlns:xs="http://www.w3.org/2001/XMLSchema">
<item oor:path="/org.openoffice.Setup/L10N"><prop oor:name="ooSetupSystemLocale" oor:op="fuse"><value>fr-FR</value></prop></item>
</oor:items>"""


def convert(src, fmt, outdir, profile):
    subprocess.run(["soffice", f"-env:UserInstallation=file://{profile}", "--headless", "--convert-to", fmt,
                    "--outdir", str(outdir), str(src)], check=True, capture_output=True, timeout=180)


def with_values(path, tmp, profile):
    """Ajoute au fichier les résultats des formules : sinon l'aperçu (téléphone, mode protégé) affiche des cases vides."""
    import re
    import zipfile
    from xml.sax.saxutils import escape

    calc = tmp / "calcul"  # dossier à part, pour ne pas écraser le fichier d'origine
    convert(path, "xlsx:Calc MS Excel 2007 XML", calc, profile)
    values = load_workbook(calc / path.name, data_only=True)
    names = load_workbook(path).sheetnames
    fixed = path.with_suffix(".tmp")
    with zipfile.ZipFile(path) as zin, zipfile.ZipFile(fixed, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item)
            m = re.fullmatch(r"xl/worksheets/sheet(\d+)\.xml", item.filename)
            if m:
                ws = values[names[int(m[1]) - 1]]

                def fill(c):
                    attrs, ref, formula = c[1], c[2], c[3]
                    v = ws[ref].value
                    attrs = re.sub(r'\s+t="\w+"', "", attrs)
                    if isinstance(v, (int, float)):
                        return f"<c{attrs}>{formula}<v>{v}</v></c>"
                    if isinstance(v, str) and v.startswith("#"):
                        raise SystemExit(f"Erreur de formule {v} : {path.name} {ws.title} {ref}")
                    return f'<c{attrs} t="str">{formula}<v>{escape(v or "")}</v></c>'

                data = re.sub(r'<c((?:\s+\w+="[^"]*")*?\s+r="([A-Z]+\d+)"(?:\s+\w+="[^"]*")*)>(<f>.*?</f>)<v\s*/?>(?:</v>)?</c>',
                              fill, data.decode(), flags=re.S).encode()
            zout.writestr(item, data)
    fixed.replace(path)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        profile = tmp / "profil"
        (profile / "user").mkdir(parents=True)
        (profile / "user" / "registrymodifications.xcu").write_text(XCU)

        for name, wb in {"modele-devis-artisan": excel.devis(), "modele-facture-artisan": excel.facture()}.items():
            path = OUT / f"{name}.xlsx"
            wb.save(path)
            with_values(path, tmp, profile)

        # Exemples remplis : seulement la feuille du document (et les annexes du devis).
        for name, wb in {"exemple-devis-artisan": excel.devis(excel.EX_DEVIS),
                         "exemple-facture-artisan": excel.facture(excel.EX_FACTURE)}.items():
            path = tmp / f"{name}.xlsx"
            wb.save(path)
            with_values(path, tmp, profile)
            values = load_workbook(path, data_only=True)
            for ws in wb.worksheets:
                for row in ws.iter_rows():
                    for cell in row:
                        if isinstance(cell.value, str) and cell.value.startswith("="):
                            cell.value = values[ws.title][cell.coordinate].value
            if not values.worksheets[2]["A1"].value:
                raise SystemExit(f"Exemple sans résultats de calcul : {name}")
            for ws in wb.worksheets[:2]:
                wb.remove(ws)
            wb.save(path)
            convert(path, "pdf", OUT, profile)

        for name, doc in {
            "relance-1-amicale": word.relance1(), "relance-2-ferme": word.relance2(),
            "mise-en-demeure-client-particulier": word.med_particulier(),
            "mise-en-demeure-client-professionnel": word.med_pro(),
            "pv-reception-travaux": word.pv(),
        }.items():
            doc.save(OUT / f"{name}.docx")
        path = tmp / "pv-reception-travaux-a-imprimer.docx"
        word.pv(blank=True).save(path)
        convert(path, "pdf", OUT, profile)

        # Images d'aperçu pour le site (première page), à partir des PDF.
        for name in ["mise-en-demeure-client-particulier", "pv-reception-travaux"]:
            convert(OUT / f"{name}.docx", "pdf", tmp, profile)
        img = OUT / "apercus"
        img.mkdir(exist_ok=True)
        for slug, pdf in {"devis": OUT / "exemple-devis-artisan.pdf", "facture": OUT / "exemple-facture-artisan.pdf",
                          "relance-impaye": tmp / "mise-en-demeure-client-particulier.pdf",
                          "pv-reception": tmp / "pv-reception-travaux.pdf"}.items():
            subprocess.run(["pdftoppm", "-png", "-r", "110", "-f", "1", "-l", "1", "-singlefile", str(pdf), str(img / slug)], check=True)
    for f in sorted(OUT.rglob("*")):
        if f.is_file():
            print(f"{f.stat().st_size // 1024:5d} Ko  {f.relative_to(OUT)}")


if __name__ == "__main__":
    main()
