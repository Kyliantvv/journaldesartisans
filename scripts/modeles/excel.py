"""Modèles Excel du Journal des Artisans : devis et facture.

Voir README.md dans ce dossier. Les textes légaux sont regroupés en haut du
fichier pour être faciles à relire et à mettre à jour.
"""
from datetime import date

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Protection, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.pagebreak import Break

VERSION = "décembre 2026"
SITE = "www.lejournaldesartisans.fr/modeles"

# --- Textes légaux -----------------------------------------------------------
FRANCHISE = "TVA non applicable, art. 293 B du CGI"
AUTOLIQ = "Autoliquidation : TVA due par le client preneur (art. 283-2 nonies du CGI)"
DEBITS = "Option pour le paiement de la taxe d'après les débits"
ESCOMPTE = "Escompte pour paiement anticipé : néant."
RETARD_PRO = (
    "Retard de paiement : pénalités au taux de trois fois le taux d'intérêt légal, exigibles sans rappel, "
    "et indemnité forfaitaire de 40 € pour frais de recouvrement."
)
RETARD_PART = "Retard de paiement : intérêts au taux légal à compter de la mise en demeure."
CERTIF = (
    "TVA à taux réduit : le client certifie, en qualité de preneur de la prestation, que les travaux portent sur "
    "des locaux à usage d'habitation achevés depuis plus de deux ans et que, sur une période de deux ans au plus, "
    "ils n'ont pas pour effet de concourir à la production d'un immeuble neuf au sens des règles de TVA, ni "
    "d'augmenter la surface de plancher des locaux existants de plus de 10 %."
)
CERTIF_ENERGIE = " Il certifie aussi que les travaux facturés au taux de 5,5 % ont la nature de travaux de rénovation énergétique."
CONFORMITE = (
    "Les équipements vendus sur cette facture bénéficient de la garantie légale de conformité, d'une durée de "
    "2 ans à compter de la délivrance du bien."
)

def lit(text):
    """Texte dans une formule. Excel refuse les morceaux de plus de 255 caractères."""
    return "&".join('"' + text[i:i + 240].replace('"', '""') + '"' for i in range(0, len(text), 240))


# --- Styles ------------------------------------------------------------------
NAVY, GREY, LINE = "0F2744", "475569", "CBD5E1"
F = "Arial"
thin = Side(style="thin", color=LINE)
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
YELLOW = PatternFill(start_color="FFF3C4", end_color="FFF3C4", fill_type="solid")
SOFT = PatternFill("solid", fgColor="EEF3FA")
DARK = PatternFill("solid", fgColor=NAVY)
EUR, PCT, DATE = '#,##0.00\\ "€"', "0.0%", "dd/mm/yyyy"
WRAP = Alignment(wrap_text=True, vertical="center")
TOP = Alignment(wrap_text=True, vertical="top")
CELL = Alignment(wrap_text=True, vertical="center", horizontal="left", indent=1)
CELLTOP = Alignment(wrap_text=True, vertical="top", horizontal="left", indent=1)
RIGHT = Alignment(horizontal="right", vertical="center")
LINES = 14  # lignes du tableau du devis
LINES_FACTURE = 11  # pour que la facture tienne sur une page


def font(size=10, bold=False, color="0F172A", italic=False):
    return Font(name=F, size=size, bold=bold, color=color, italic=italic)


class Sheet:
    """Petites aides pour poser du texte, des champs à remplir et des formules."""

    def __init__(self, ws, widths):
        self.ws = ws
        ws.sheet_view.showGridLines = False
        for col, w in zip("ABCDEFGHIJ", widths):
            ws.column_dimensions[col].width = w

    def put(self, ref, value=None, *, to=None, size=10, bold=False, color="0F172A", italic=False,
            align=WRAP, fmt=None, fill=None, box=False):
        ws, c = self.ws, self.ws[ref]
        if align is WRAP and (box or fill is DARK):
            align = CELL
        elif align is TOP and box:
            align = CELLTOP
        if to:
            if box:
                for row in ws[f"{ref}:{to}"]:
                    for cell in row:
                        cell.border = BOX
            ws.merge_cells(f"{ref}:{to}")
        c.value, c.font, c.alignment = value, font(size, bold, color, italic), align
        if fmt:
            c.number_format = fmt
        if fill:
            c.fill = fill
        if box:
            c.border = BOX
        return c

    def field(self, ref, value=None, *, required=False, box=True, **kw):
        """Case à remplir : déverrouillée, jaune tant qu'une case obligatoire est vide."""
        kw.setdefault("align", CELL)
        if kw["align"] is TOP:
            kw["align"] = CELLTOP
        c = self.put(ref, value, box=box, **kw)
        area = self.ws[f"{ref}:{kw['to']}"] if kw.get("to") else ((c,),)
        for row in area:
            for cell in row:
                cell.protection = Protection(locked=False)
        if required:
            rng = f"{ref}:{kw['to']}" if kw.get("to") else ref
            col, line = ref.rstrip("0123456789"), ref.lstrip("ABCDEFGHIJ")
            self.ws.conditional_formatting.add(
                rng, FormulaRule(formula=[f'LEN(${col}${line})=0'], fill=YELLOW))
        return c

    def choice(self, ref, source, message=None):
        dv = DataValidation(type="list", formula1=source, allow_blank=True)
        dv.error, dv.errorTitle = "Choisis une valeur dans la liste.", "Valeur non prévue"
        if message:
            dv.prompt, dv.promptTitle = message, "À choisir"
        self.ws.add_data_validation(dv)
        dv.add(ref)

    def height(self, row, pts):
        self.ws.row_dimensions[row].height = pts

    def protect(self):
        p = self.ws.protection
        p.sheet = True
        p.formatCells = p.formatRows = p.formatColumns = False

    def page(self, area, footer, pages=0):
        ws = self.ws
        ws.print_area = area
        ws.page_setup.paperSize, ws.page_setup.orientation = 9, "portrait"
        ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, pages
        ws.sheet_properties.pageSetUpPr.fitToPage = True
        ws.print_options.horizontalCentered = True
        m = ws.page_margins
        m.left = m.right = 0.5
        m.top, m.bottom = 0.5, 0.6
        ws.oddFooter.center.text = footer
        ws.oddFooter.center.size = 8


# --- Feuille « Mes infos » ---------------------------------------------------
REGIMES = ["Je facture la TVA", "Franchise de TVA (sans TVA)"]
INFOS = [
    ("Mon entreprise", None, None, None, False),
    ("nom", "Nom de l'entreprise", "Entrepreneur individuel ou micro : prénom et nom, avec « EI » ou « Entrepreneur individuel ».", None, True),
    ("forme", "Forme juridique et capital", "Seulement pour une société. Exemple : EURL au capital de 5 000 €.", None, False),
    ("adresse", "Adresse", "Pour une société : le siège social.", None, True),
    ("ville", "Code postal et ville", None, None, True),
    ("tel", "Téléphone", None, None, True),
    ("mail", "E-mail", None, None, True),
    ("siret", "Numéro SIRET", "14 chiffres. Il contient ton SIREN (les 9 premiers).", None, True),
    ("immat", "Immatriculation (RNE ou RCS)", "Exemple : RNE, ou RCS Lyon pour une société.", None, False),
    ("tvanum", "Numéro de TVA intracommunautaire", "Obligatoire sur les factures de plus de 150 € HT si tu factures la TVA.", None, False),
    ("TVA", None, None, None, False),
    ("regime", "Mon régime de TVA", "Clique sur la case, puis sur la flèche. En cas de doute, regarde tes dernières factures ou demande à ton comptable.", REGIMES[0], True),
    ("taux1", "Taux normal", "20 % en métropole. À adapter en Guadeloupe, Martinique et à La Réunion.", 0.2, True),
    ("taux2", "Taux réduit travaux", "10 % : amélioration, entretien, aménagement d'un logement de plus de 2 ans.", 0.1, True),
    ("taux3", "Taux réduit énergie", "5,5 % : rénovation énergétique d'un logement de plus de 2 ans.", 0.055, True),
    ("Assurance et qualifications", None, None, None, False),
    ("assureur", "Assureur décennale ou pro : nom et adresse", "Obligatoire sur tes devis et tes factures si ton métier impose une assurance.", None, True),
    ("contrat", "Numéro du contrat", None, None, True),
    ("zone", "Zone géographique couverte", "Exemple : France métropolitaine.", None, True),
    ("rge", "Qualification RGE", "Si tu en as une : organisme et numéro.", None, False),
    ("Clients particuliers", None, None, None, False),
    ("mediateur", "Médiateur de la consommation", "Nom, adresse et site internet. Obligatoire si tu travailles pour des particuliers.", None, True),
    ("horaire", "Taux horaire de main-d'œuvre TTC", "Repris sur le devis.", None, False),
    ("Paiement", None, None, None, False),
    ("iban", "IBAN", "Pour être payé par virement.", None, False),
    ("bic", "BIC", None, None, False),
]


def infos_sheet(wb, data, facture):
    s = Sheet(wb.create_sheet("1. Mes infos"), [38, 52, 70])
    s.put("A1", "Mes infos : à remplir une seule fois", to="C1", size=16, bold=True, color=NAVY)
    s.height(1, 30)
    s.put("A2", "Ces informations se recopient toutes seules dans l'autre feuille. Les cases jaunes sont à remplir. "
                "Ensuite, enregistre ce fichier : il devient ton modèle de base.", to="C2", color=GREY)
    s.height(2, 32)
    refs, r = {}, 4
    rows = list(INFOS)
    if facture:
        i = next(i for i, x in enumerate(rows) if x[0] == "taux1")
        rows.insert(i, ("debits", "J'ai choisi de payer la TVA d'après les débits",
                        "« Non » dans la plupart des cas. « Oui » seulement si tu as pris cette option auprès des impôts.", "Non", True))
        rows = [x for x in rows if x[0] != "horaire"]
    for key, label, note, default, required in rows:
        if label is None:
            s.put(f"A{r}", key, to=f"C{r}", bold=True, color="FFFFFF", fill=DARK)
            s.height(r, 20)
        else:
            s.put(f"A{r}", label, bold=True)
            fmt = PCT if key.startswith("taux") else EUR if key == "horaire" else "@" if key in ("siret", "tel", "iban", "contrat") else None
            s.field(f"B{r}", data.get(key, default), required=required, fmt=fmt,
                    align=CELL)
            s.put(f"C{r}", note, size=9, color=GREY)
            s.height(r, 32 if key in ("assureur", "mediateur") else 26 if note and len(note) > 85 else 20)
            refs[key] = f"'1. Mes infos'!$B${r}"
        r += 1
    s.choice(refs["regime"].split("!")[1].replace("$", ""), f'"{",".join(REGIMES)}"')
    if facture:
        s.choice(refs["debits"].split("!")[1].replace("$", ""), '"Non,Oui"')
    s.protect()
    s.page(f"A1:C{r - 1}", "", pages=1)
    s.ws.page_setup.orientation = "landscape"
    return refs


def show(ref, missing="", before=""):
    pre = f'"{before}"&' if before else ""
    return f'IF({ref}="","{missing}",{pre}{ref})'


# --- Blocs communs au devis et à la facture ----------------------------------
def header(s, R, title):
    s.put("A1", "=" + show(R["nom"], "[Nom de ton entreprise]"), size=15, bold=True, color=NAVY)
    s.height(1, 28)
    s.put("A2", "=" + show(R["forme"]), size=9)
    s.put("A3", "=" + show(R["adresse"], "[Adresse]"), size=9)
    s.put("A4", "=" + show(R["ville"], "[Code postal et ville]"), size=9)
    s.put("A5", f'={show(R["tel"], "[Téléphone]")}&"  ·  "&{show(R["mail"], "[E-mail]")}', size=9)
    s.put("A6", f'="SIRET "&{show(R["siret"], "[à compléter]")}&{show(R["immat"], "", "  ·  ")}', size=9)
    s.put("A7", "=" + show(R["tvanum"], "", "TVA "), size=9)
    s.put("A8", "=" + show(R["rge"], "", "RGE : "), size=9)
    s.height(5, 15)
    if not title.startswith("="):
        s.put("B1", title, to="F1", size=20, bold=True, color=NAVY, align=RIGHT)


def right_fields(s, rows, data):
    for r, (key, label, fmt, required) in enumerate(rows, start=2):
        s.put(f"B{r}", label, to=f"D{r}", size=9, color=GREY, align=RIGHT)
        s.field(f"E{r}", data.get(key), to=f"F{r}", required=required, fmt=fmt,
                align=Alignment(horizontal="center", vertical="center"))
        s.height(r, 18)


def band(s, r, text):
    s.put(f"A{r}", text, to=f"F{r}", bold=True, color="FFFFFF", fill=DARK, size=9.5)
    s.height(r, 18)


def table(s, R, r0, lines, count=LINES):
    """Tableau des prestations. Renvoie (1re ligne, dernière ligne)."""
    for col, h in zip("ABCDEF", ["Désignation", "Unité", "Qté", "Prix unit. HT", "TVA", "Total HT"]):
        s.put(f"{col}{r0}", h, bold=True, color="FFFFFF", fill=DARK, box=True, size=9.5,
              align=Alignment(horizontal="left" if col == "A" else "center", vertical="center"))
    s.height(r0, 20)
    a, b = r0 + 1, r0 + count
    for i in range(count):
        r, x = a + i, (lines[i] if i < len(lines) else (None,) * 5)
        first = i == 0
        s.field(f"A{r}", x[0], required=first, size=9.5)
        s.field(f"B{r}", x[1], align=Alignment(horizontal="center", vertical="center"), size=9.5)
        s.field(f"C{r}", x[2], required=first, fmt="#,##0.##", align=RIGHT, size=9.5)
        s.field(f"D{r}", x[3], required=first, fmt=EUR, align=RIGHT, size=9.5)
        s.field(f"E{r}", x[4], fmt=PCT, align=Alignment(horizontal="center", vertical="center"), size=9.5)
        s.put(f"F{r}", f'=IF(OR(C{r}="",D{r}=""),"",ROUND(C{r}*D{r},2))', fmt=EUR, align=RIGHT, box=True, size=9.5)
        text = x[0] or ""
        s.height(r, 27 if len(text) > 48 else 19)
    dv = DataValidation(type="list", formula1='"u,h,j,m,m²,m³,kg,lot,forfait"', allow_blank=True, showErrorMessage=False)
    s.ws.add_data_validation(dv)
    dv.add(f"B{a}:B{b}")
    t1, t3 = R["taux1"], R["taux3"].split("!")[1]
    s.choice(f"E{a}:E{b}", f"{t1}:{t3}")
    num = DataValidation(type="decimal", operator="between", formula1="-9999999", formula2="9999999", allow_blank=True)
    num.error, num.errorTitle = "Écris seulement un nombre, sans le signe € ni l'unité.", "Nombre attendu"
    s.ws.add_data_validation(num)
    num.add(f"C{a}:D{b}")
    return a, b


def total_row(s, r, label, formula, *, strong=False, rate=None):
    kw = dict(bold=strong, fill=DARK if strong else None, color="FFFFFF" if strong else "0F172A", size=11 if strong else 10)
    if rate:
        s.put(f"C{r}", label, to=f"D{r}", align=RIGHT, **kw)
        s.put(f"E{r}", f"={rate}", fmt=PCT, align=Alignment(horizontal="center", vertical="center"), **kw)
    else:
        s.put(f"C{r}", label, to=f"E{r}", align=RIGHT, **kw)
    s.put(f"F{r}", formula, fmt=EUR, align=RIGHT, **kw)
    s.height(r, 22 if strong else 17)


def checks(s, items):
    """Contrôles à l'écran, à droite de la page. Ils ne s'impriment pas."""
    s.put("H1", "Contrôle avant envoi (ne s'imprime pas)", bold=True, color=NAVY, size=11)
    for r, (cond, bad, ok) in enumerate(items, start=2):
        s.put(f"H{r}", f'=IF({cond},"À compléter : {bad}","OK : {ok}")', size=9)
    rng = f"H2:H{len(items) + 1}"
    s.ws.conditional_formatting.add(rng, FormulaRule(formula=['LEFT(H2,1)="À"'], font=Font(color="B91C1C", bold=True)))
    s.ws.conditional_formatting.add(rng, FormulaRule(formula=['LEFT(H2,2)="OK"'], font=Font(color="15803D")))


def signature(s, r, left, right):
    s.put(f"A{r}", left, to=f"A{r + 5}", align=TOP, box=True, size=9)
    s.put(f"B{r}", right, to=f"F{r + 5}", align=TOP, box=True, size=9)
    for i in range(6):
        s.height(r + i, 15)


def readme(wb, title, blocks):
    s = Sheet(wb.create_sheet("À lire"), [4, 110])
    s.put("A1", title, to="B1", size=16, bold=True, color=NAVY)
    s.height(1, 30)
    r = 2
    for head, items in blocks:
        r += 1
        s.put(f"A{r}", head, to=f"B{r}", bold=True, color="FFFFFF", fill=DARK)
        s.height(r, 20)
        for n, t in enumerate(items, 1):
            r += 1
            s.put(f"A{r}", n, align=Alignment(horizontal="center", vertical="top"), color=GREY)
            s.put(f"B{r}", t, align=TOP)
            s.height(r, 15 * (1 + len(t) // 112) + 3)
        r += 1
    s.protect()
    s.page(f"A1:B{r}", "")


# --- Devis -------------------------------------------------------------------
def devis(d=None):
    d = d or {}
    wb = Workbook()
    wb.remove(wb.active)
    R = infos_sheet(wb, d.get("infos", {}), facture=False)
    s = Sheet(wb.create_sheet("2. Devis"), [49, 8, 8, 13, 9, 14, 2, 62])
    fr = f'{R["regime"]}="{REGIMES[1]}"'

    header(s, R, "DEVIS")
    right_fields(s, [("num", "Devis n°", "@", True), ("date", "Date du devis", DATE, True),
                     ("fin", "Valable jusqu'au", DATE, True), ("debut", "Début prévu des travaux", None, True),
                     ("duree", "Durée estimée", None, True)], d)

    s.put("A10", "Client", bold=True, color=NAVY)
    s.put("B10", "Adresse du chantier", to="F10", bold=True, color=NAVY)
    s.field("A11", d.get("client"), required=True, align=TOP)
    s.field("B11", d.get("chantier"), to="F11", required=True, align=TOP)
    s.height(11, 62)
    s.put("A12", "Nom, adresse, téléphone, e-mail", size=8, color=GREY, italic=True)
    s.put("A13", "Nature des travaux", bold=True, color=NAVY)
    s.field("A14", d.get("objet"), to="F14", required=True)
    s.height(14, 30)

    a, b = table(s, R, 16, d.get("lignes", []))
    t = b + 1
    HT, V1, V2, V3, TTC, AC, SO = (f"F{t + i}" for i in range(7))
    total_row(s, t, "Total HT", f"=SUM(F{a}:F{b})", strong=False)
    for i, k in enumerate(("taux1", "taux2", "taux3"), start=1):
        total_row(s, t + i, "TVA à", f'=IF({fr},0,ROUND(SUMIF(E{a}:E{b},{R[k]},F{a}:F{b})*{R[k]},2))', rate=R[k])
    total_row(s, t + 4, f'=IF({fr},"Total à payer","Total TTC")', f"=SUM({HT}:{V3})", strong=True)
    s.put(f"C{t + 5}", "Acompte à la commande", to=f"D{t + 5}", align=RIGHT, size=9)
    s.field(f"E{t + 5}", d.get("acompte"), fmt="0%", align=Alignment(horizontal="center", vertical="center"))
    s.put(AC, f"=ROUND({TTC}*E{t + 5},2)", fmt=EUR, align=RIGHT)
    total_row(s, t + 6, "Reste à payer ensuite", f"={TTC}-{AC}")
    s.put(f"A{t}", "Conditions de paiement", bold=True, color=NAVY)
    s.field(f"A{t + 1}", d.get("paiement"), to=f"A{t + 6}", required=True, align=TOP, size=9.5)

    r = t + 8
    s.ws.row_breaks.append(Break(id=r - 1))
    band(s, r, "Informations obligatoires")
    info = [
        ("prixdevis", "Ce devis est", "Gratuit", True, 18),
        ("horaire", "Taux horaire de main-d'œuvre (TTC)", f'=IF({R["horaire"]}="","",{R["horaire"]})', True, 18),
        ("temps", "Façon de compter le temps passé", None, True, 18),
        ("deplacement", "Frais de déplacement", None, True, 18),
        ("dechets1", "Déchets : quantité totale estimée", None, True, 18),
        ("dechets2", "Déchets : tri et enlèvement prévus", None, True, 28),
        ("dechets3", "Déchets : lieu de dépôt (nom, adresse, type)", None, True, 28),
        ("dechets4", "Déchets : coût estimé", None, True, 18),
    ]
    pos = {}
    for key, label, default, req, h in info:
        r += 1
        s.put(f"A{r}", label, size=9.5, box=True)
        s.field(f"B{r}", d.get(key, default), to=f"F{r}", required=req, size=9.5, fmt=EUR if key == "horaire" else None,
                align=CELL)
        s.height(r, h)
        pos[key] = f"B{r}"
    for label, formula, h in [
        ("Assurance décennale ou professionnelle",
         f'={show(R["assureur"], "[à compléter dans Mes infos]")}&{show(R["contrat"], "", ", contrat n° ")}&{show(R["zone"], "", ", zone couverte : ")}&". Attestation jointe."', 30),
        ("Médiateur de la consommation (client particulier)", "=" + show(R["mediateur"], "[à compléter dans Mes infos]"), 30),
    ]:
        r += 1
        s.put(f"A{r}", label, size=9.5, box=True)
        s.put(f"B{r}", formula, to=f"F{r}", size=9.5, box=True)
        s.height(r, h)

    r += 1
    nl = "&CHAR(10)&"
    s.put(f"A{r}",
          f'=IF({fr},"{FRANCHISE}"{nl}"",IF({V2}+{V3}=0,"",{lit(CERTIF)}&IF({V3}=0,"",{lit(CERTIF_ENERGIE)})&CHAR(10)))'
          f'&"{RETARD_PART} Client professionnel : pénalités de trois fois le taux d\'intérêt légal et indemnité forfaitaire de 40 €."{nl}'
          f'"Tout travail supplémentaire fait l\'objet d\'un devis ou d\'un avenant signé avant son exécution."',
          to=f"F{r}", size=8.5, color="334155", align=TOP)
    s.height(r, 98)
    r += 2
    signature(s, r, "L'entreprise\nDate et signature",
              "Le client\nDate, mention « Bon pour accord » et signature\n\n")
    end = r + 5

    empty = lambda ref: f'{ref}=""'
    checks(s, [
        (f'OR({empty(R["nom"])},{empty(R["adresse"])},{empty(R["siret"])})', "nom, adresse ou SIRET (feuille 1)", "ton entreprise"),
        ("OR(E2=\"\",E3=\"\",E4=\"\")", "numéro, date ou validité du devis", "numéro, date et validité"),
        ('OR(E5="",E6="")', "début ou durée des travaux", "début et durée des travaux"),
        ('OR(A11="",B11="")', "client ou adresse du chantier", "client et chantier"),
        (f"{HT}=0", "aucune ligne de travaux chiffrée", "travaux chiffrés"),
        (f'AND(NOT({fr}),ABS(SUMIF(E{a}:E{b},{R["taux1"]},F{a}:F{b})+SUMIF(E{a}:E{b},{R["taux2"]},F{a}:F{b})+SUMIF(E{a}:E{b},{R["taux3"]},F{a}:F{b})-{HT})>0.004)',
         "taux de TVA sur chaque ligne", "taux de TVA"),
        (f'OR({pos["horaire"]}="",{pos["temps"]}="",{pos["deplacement"]}="")', "main-d'œuvre ou déplacement", "main-d'œuvre et déplacement"),
        ("OR(" + ",".join(f'{pos[f"dechets{i}"]}=""' for i in range(1, 5)) + ")", "les 4 lignes déchets (« Aucun » si pas de déchet)", "déchets"),
        (empty(R["assureur"]), "assurance (feuille 1)", "assurance, pense à joindre l'attestation"),
        (empty(R["mediateur"]), "médiateur, si ton client est un particulier", "médiateur"),
    ])
    s.protect()
    s.page(f"A1:F{end}", "Page &P / &N")
    s.ws.freeze_panes = None

    annexe(wb, R)
    readme(wb, "Modèle de devis : mode d'emploi", [
        ("Comment faire", [
            "Remplis la feuille « 1. Mes infos » une seule fois, puis enregistre le fichier : c'est ton modèle.",
            "Pour chaque client, fais une copie du fichier et remplis la feuille « 2. Devis ». Les cases jaunes sont obligatoires et deviennent blanches une fois remplies. Les totaux se calculent seuls.",
            "Regarde le contrôle à droite du devis : il te dit ce qui manque. Il ne s'imprime pas.",
            "Enregistre la feuille en PDF (Fichier, Exporter ou Imprimer en PDF) et envoie-la avec ton attestation d'assurance.",
            "Client particulier qui signe chez lui ou à distance : remets-lui aussi la feuille « 3. Annexes client ».",
            "Pour une remise, ajoute une ligne avec un prix négatif. Pour agrandir une ligne, tire le bas de son numéro à gauche.",
            "Les formules sont protégées, sans mot de passe : menu Révision, puis Ôter la protection de la feuille.",
        ]),
        ("À savoir", [
            "Devis signé chez le client ou à distance : il a 14 jours pour se rétracter. S'il a signé chez lui, tu ne peux rien encaisser pendant 7 jours. Exception : le dépannage urgent qu'il t'a demandé.",
            "Écris bien « acompte » : sans précision, la somme versée est considérée comme des arrhes, et le client peut renoncer en les perdant.",
            "Rénovation énergétique avec aides : joins ton certificat RGE. Si tu sous-traites, indique avant la signature qui est le sous-traitant et s'il a le label. Ce modèle ne remplace pas les exigences propres à chaque aide (MaPrimeRénov', CEE, éco-PTZ).",
            "Micro-entreprise : la mention « art. 293 B du CGI » reste admise sur les factures jusqu'au 30 juin 2028, même si la règle change de code au 1er janvier 2027.",
        ]),
        ("Sources et limites", [
            f"Modèle vérifié en {VERSION} sur service-public.gouv.fr, le BOFiP (impôts) et les sites de la Capeb et de la FFB. Dernière version et explications : {SITE}",
            "Ce modèle couvre les cas courants. Pour un gros chantier, un marché public, une copropriété ou une maison individuelle, demande conseil à ta fédération, à ta CMA ou à un juriste.",
        ]),
    ])
    wb._sheets = [wb["À lire"], wb["1. Mes infos"], wb["2. Devis"], wb["3. Annexes client"]]
    wb.active = 0
    meta(wb, "Modèle de devis pour artisan")
    return wb


def annexe(wb, R):
    s = Sheet(wb.create_sheet("3. Annexes client"), [50, 50])
    s.put("A1", "Annexes au devis", size=16, bold=True, color=NAVY)
    s.height(1, 28)
    s.put("B1", "=\"Devis n° \"&IF('2. Devis'!E2=\"\",\"..........\",'2. Devis'!E2)", align=RIGHT, bold=True)
    r = 2

    def title(text):
        nonlocal r
        r += 1
        s.put(f"A{r}", text, to=f"B{r}", bold=True, color="FFFFFF", fill=DARK)
        s.height(r, 19)
        r += 1

    def para(text, h):
        nonlocal r
        s.put(f"A{r}", text, to=f"B{r}", size=9.5, align=TOP)
        s.height(r, h)
        r += 1

    title("1. Pièces, éléments ou appareils remplacés")
    para("Avant les travaux, le client indique s'il souhaite récupérer les pièces, éléments ou appareils remplacés :\n"
         "☐ Oui, je souhaite les récupérer.          ☐ Non, je ne souhaite pas les récupérer.\n"
         "Mention « Lu et approuvé », date et signature du client :", 78)
    title("2. Droit de rétractation (devis signé à distance ou hors des locaux de l'entreprise)")
    para("Vous avez le droit de vous rétracter du présent contrat sans donner de motif dans un délai de quatorze jours. "
         "Ce délai commence le lendemain de la signature du devis. S'il se termine un samedi, un dimanche ou un jour férié, "
         "il est prolongé jusqu'au premier jour ouvrable suivant.\n"
         "Pour vous rétracter, envoyez-nous avant la fin du délai le formulaire ci-dessous ou toute autre déclaration claire "
         "(lettre ou e-mail), de préférence en recommandé avec accusé de réception.\n"
         "Nous vous rembourserons tous les paiements reçus au plus tard quatorze jours après avoir été informés de votre "
         "décision, par le même moyen de paiement, sauf accord de votre part pour un autre moyen, et sans frais pour vous.\n"
         "Si vous avez demandé que les travaux commencent pendant ce délai, vous devrez payer un montant proportionnel aux "
         "travaux déjà réalisés le jour où vous vous rétractez. Vous perdez votre droit de rétractation si les travaux ont été "
         "entièrement exécutés avant la fin du délai, à votre demande expresse et après l'avoir reconnu.\n"
         "Ce droit ne s'applique pas aux travaux d'entretien ou de réparation à réaliser en urgence à votre domicile et que "
         "vous avez expressément demandés, dans la limite des pièces et travaux strictement nécessaires, ni aux biens "
         "fabriqués sur mesure.", 172)
    title("3. Demande de début des travaux avant la fin des 14 jours (facultatif)")
    para("☐ Je demande expressément que les travaux commencent avant la fin du délai de rétractation. Je reconnais que, si je me "
         "rétracte, je devrai payer la part déjà réalisée, et que je perdrai mon droit de rétractation une fois les travaux "
         "entièrement exécutés.\nNom, date et signature du client :", 82)
    title("4. Formulaire de rétractation")
    s.ws.row_breaks.append(Break(id=r - 2))
    para("Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat.", 20)
    s.put(f"A{r}", f'="À l\'attention de : "&{show(R["nom"], "[nom de l\'entreprise]")}&", "&{show(R["adresse"], "[adresse]")}&", "&{show(R["ville"], "[ville]")}&{show(R["mail"], "", ", ")}',
          to=f"B{r}", size=9.5, align=TOP)
    s.height(r, 30)
    r += 1
    para("Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat portant sur la vente du "
         "bien (*)/pour la prestation de services (*) ci-dessous :\n\n\n"
         "Commandé le (*)/reçu le (*) :\n\n"
         "Nom du (des) consommateur(s) :\n\n"
         "Adresse du (des) consommateur(s) :\n\n"
         "Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :\n\n\n"
         "Date :\n\n(*) Rayez la mention inutile.", 235)
    s.protect()
    s.page(f"A1:B{r}", "Annexes au devis, page &P / &N")


# --- Facture -----------------------------------------------------------------
TYPES = ["FACTURE", "FACTURE D'ACOMPTE", "FACTURE DE SOLDE", "AVOIR"]
NATURES = ["Prestation de services", "Livraison de biens", "Livraison de biens et prestation de services"]


def facture(d=None):
    d = d or {}
    wb = Workbook()
    wb.remove(wb.active)
    R = infos_sheet(wb, d.get("infos", {}), facture=True)
    s = Sheet(wb.create_sheet("2. Facture"), [49, 8, 8, 13, 11, 14, 2, 62, 10])
    fr = f'{R["regime"]}="{REGIMES[1]}"'

    header(s, R, "=")
    s.field("B1", d.get("type", TYPES[0]), to="F1", size=17, bold=True, color=NAVY, align=RIGHT, box=False)
    s.choice("B1", f'"{",".join(TYPES)}"', "Facture, facture d'acompte, de solde ou avoir.")
    right_fields(s, [("num", "Facture n°", "@", True), ("date", "Date de la facture", DATE, True),
                     ("fait", "Fin des travaux (ou date de l'acompte)", DATE, True), ("echeance", "À payer au plus tard le", DATE, True),
                     ("devis", "Devis ou bon de commande n°", "@", False)], d)

    s.put("A10", "Client : nom et adresse de facturation", bold=True, color=NAVY)
    s.put("B10", "Adresse du chantier ou de livraison", to="F10", bold=True, color=NAVY)
    s.field("A11", d.get("client"), required=True, align=TOP)
    s.field("B11", d.get("chantier"), to="F11", required=True, align=TOP)
    s.height(11, 62)
    small = [("typeclient", "Type de client", "Particulier", '"Particulier,Professionnel"'),
             ("siren", "Numéro SIREN du client (professionnel)", None, None),
             ("tvaclient", "Numéro de TVA du client (professionnel)", None, None),
             ("nature", "Nature de l'opération", NATURES[0], f'"{",".join(NATURES)}"')]
    P = {}
    for r, (key, label, default, src) in enumerate(small, start=12):
        s.put(f"A{r}", label, size=9.5, box=True)
        s.field(f"B{r}", d.get(key, default), to=f"F{r}", size=9.5, fmt="@", align=CELL)
        s.height(r, 17)
        P[key] = f"$B${r}"
        if src:
            s.choice(f"B{r}", src)
    # Options à droite de la page : elles changent les mentions mais ne s'impriment pas.
    s.put("H14", "Options (ne s'impriment pas)", bold=True, color=NAVY, size=11)
    for r, key, label in [(15, "autoliq", "Je suis sous-traitant et mon client doit la TVA (autoliquidation)"),
                          (16, "conformite", "Je vends à un particulier : éclairage, électroménager, outil à moteur…")]:
        s.put(f"H{r}", label, size=9)
        s.field(f"I{r}", d.get(key, "Non"), align=Alignment(horizontal="center", vertical="center"))
        s.choice(f"I{r}", '"Non,Oui"')
        P[key] = f"$I${r}"
    pro, auto = f'{P["typeclient"]}="Professionnel"', f'{P["autoliq"]}="Oui"'
    notva = f"OR({fr},{auto})"

    a, b = table(s, R, 17, d.get("lignes", []), LINES_FACTURE)
    t = b + 1
    HT, V3, TTC = f"F{t}", f"F{t + 3}", f"F{t + 4}"
    total_row(s, t, "Total HT", f"=SUM(F{a}:F{b})")
    for i, k in enumerate(("taux1", "taux2", "taux3"), start=1):
        total_row(s, t + i, "TVA à", f'=IF({notva},0,ROUND(SUMIF(E{a}:E{b},{R[k]},F{a}:F{b})*{R[k]},2))', rate=R[k])
    total_row(s, t + 4, f'=IF({notva},"Total","Total TTC")', f"=SUM({HT}:{V3})")
    s.put(f"A{t}", "Moyen de paiement", bold=True, color=NAVY)
    s.field(f"A{t + 1}", d.get("paiement"), to=f"A{t + 2}", required=True, align=TOP, size=9.5)
    s.put(f"A{t + 3}", "=" + show(R["iban"], "", "IBAN : "), size=9.5)
    s.put(f"A{t + 4}", "=" + show(R["bic"], "", "BIC : "), size=9.5)

    q = t + 6
    for col, h in zip("ADEF", ["Acomptes déjà facturés (numéro et date de la facture d'acompte)", "HT", "TVA", "TTC"]):
        s.put(f"{col}{q}", h, to=f"C{q}" if col == "A" else None, size=9, bold=True, fill=SOFT, box=True,
              align=Alignment(horizontal="left" if col == "A" else "center", vertical="center"))
    ac = d.get("acomptes", [])
    for i in range(1, 4):
        x = ac[i - 1] if i <= len(ac) else (None, None, None)
        s.field(f"A{q + i}", x[0], to=f"C{q + i}", size=9.5)
        s.field(f"D{q + i}", x[1], fmt=EUR, align=RIGHT, size=9.5)
        s.field(f"E{q + i}", x[2], fmt=EUR, align=RIGHT, size=9.5)
        s.put(f"F{q + i}", f'=IF(AND(D{q + i}="",E{q + i}=""),"",ROUND(D{q + i}+E{q + i},2))', fmt=EUR, align=RIGHT, box=True, size=9.5)
        s.height(q + i, 17)
    n = q + 4
    s.put(f"A{n}", "Reste après acomptes", to=f"C{n}", size=9.5, align=RIGHT)
    s.put(f"D{n}", f"={HT}-SUM(D{q + 1}:D{q + 3})", fmt=EUR, align=RIGHT, size=9.5)
    s.put(f"E{n}", f"=SUM(F{t + 1}:F{t + 3})-SUM(E{q + 1}:E{q + 3})", fmt=EUR, align=RIGHT, size=9.5)
    s.put(f"F{n}", f"=ROUND(D{n}+E{n},2)", fmt=EUR, align=RIGHT, size=9.5)
    total_row(s, n + 1, "NET À PAYER", f"=F{n}", strong=True)

    r = n + 3
    band(s, r, "Mentions")
    r += 1
    s.put(f"A{r}",
          f'="Nature de l\'opération : "&{P["nature"]}&"."&CHAR(10)'
          f'&IF({fr},"{FRANCHISE}"&CHAR(10),IF({auto},"{AUTOLIQ}"&CHAR(10),IF({R["debits"]}="Oui","{DEBITS}"&CHAR(10),"")))'
          f'&"{ESCOMPTE}"&CHAR(10)&IF({pro},{lit(RETARD_PRO)},{lit(RETARD_PART)})'
          f'&IF({P["conformite"]}="Oui",CHAR(10)&{lit(CONFORMITE)},"")',
          to=f"F{r}", size=9, align=TOP)
    s.height(r, 78)
    for label, formula in [
        ("Assurance décennale ou professionnelle",
         f'={show(R["assureur"], "[à compléter dans Mes infos]")}&{show(R["contrat"], "", ", contrat n° ")}&{show(R["zone"], "", ", zone couverte : ")}&". Attestation jointe."'),
        ("Médiateur de la consommation (client particulier)",
         f'=IF({pro},"Sans objet (client professionnel)",{show(R["mediateur"], "[à compléter dans Mes infos]")})'),
    ]:
        r += 1
        s.put(f"A{r}", label, size=9.5, box=True)
        s.put(f"B{r}", formula, to=f"F{r}", size=9.5, box=True)
        s.height(r, 30)
    end = r

    rates = "+".join(f'SUMIF(E{a}:E{b},{R[k]},F{a}:F{b})' for k in ("taux1", "taux2", "taux3"))
    checks(s, [
        (f'OR({R["nom"]}="",{R["adresse"]}="",{R["siret"]}="")', "nom, adresse ou SIRET (feuille 1)", "ton entreprise"),
        ('OR(E2="",E3="")', "numéro ou date de la facture", "numéro et date"),
        ('OR(E4="",E5="")', "date des travaux ou date limite de paiement", "dates des travaux et de paiement"),
        ('OR(A11="",B11="")', "client ou adresse du chantier", "client et chantier"),
        (f'AND({pro},{P["siren"]}="")', "SIREN du client (obligatoire au 1er septembre 2027)", "SIREN du client"),
        (f'AND({auto},OR({P["tvaclient"]}="",{R["tvanum"]}="",NOT({pro})))', "autoliquidation : client professionnel et les 2 numéros de TVA", "autoliquidation"),
        (f'AND(NOT({fr}),{R["tvanum"]}="",{HT}>150)', "ton numéro de TVA (feuille 1)", "ton numéro de TVA"),
        (f"{HT}=0", "aucune ligne chiffrée", "lignes chiffrées"),
        (f"AND(NOT({notva}),ABS({rates}-{HT})>0.004)", "taux de TVA sur chaque ligne", "taux de TVA"),
        (f'{R["assureur"]}=""', "assurance (feuille 1)", "assurance, pense à joindre l'attestation"),
    ])
    s.protect()
    s.page(f"A1:F{end}", "Page &P / &N", pages=1)

    readme(wb, "Modèle de facture : mode d'emploi", [
        ("Comment faire", [
            "Remplis la feuille « 1. Mes infos » une seule fois, puis enregistre le fichier : c'est ton modèle.",
            "Pour chaque facture, fais une copie du fichier et remplis la feuille « 2. Facture ». Les cases jaunes sont obligatoires et deviennent blanches une fois remplies.",
            "Tu es sous-traitant, ou tu vends des équipements comme des luminaires à un particulier ? Règle les deux options à droite de la facture : la bonne mention s'ajoute.",
            "Numérote tes factures à la suite, sans trou et sans doublon : 2027-001, 2027-002, 2027-003…",
            "Regarde le contrôle à droite de la facture : il te dit ce qui manque. Il ne s'imprime pas.",
            "Enregistre en PDF avant d'envoyer. Une facture envoyée ne se modifie plus : pour la corriger, fais un avoir (choisis « AVOIR » en haut, mets des prix négatifs et rappelle le numéro de la facture corrigée).",
            "Facture de solde : mets tout le chantier dans le tableau, puis les acomptes déjà facturés, avec leur TVA, dans la partie prévue. Le reste à payer se calcule seul.",
            "Les formules sont protégées, sans mot de passe : menu Révision, puis Ôter la protection de la feuille.",
        ]),
        ("Facture électronique : jusqu'à quand utiliser ce modèle", [
            "Clients professionnels : à partir du 1er septembre 2027, les PME, TPE et micro-entreprises devront envoyer leurs factures par une plateforme agréée. Un fichier Excel ou un PDF ne suffira plus.",
            "Clients particuliers : tu pourras continuer à leur donner une facture classique, mais tu devras transmettre les données de tes ventes par ta plateforme (e-reporting).",
            "Recevoir : depuis le 1er septembre 2026, tu dois déjà pouvoir recevoir les factures électroniques de tes fournisseurs.",
            "Ce modèle contient déjà les mentions qui s'ajouteront en 2027 : SIREN du client, adresse du chantier, nature de l'opération et option pour les débits.",
        ]),
        ("À savoir", [
            "Taux réduit de TVA : le client doit avoir signé la mention qui le justifie. Elle est dans notre modèle de devis.",
            "Micro-entreprise : la mention « art. 293 B du CGI » reste admise sur les factures jusqu'au 30 juin 2028, même si la règle change de code au 1er janvier 2027.",
            "Travaux pour une mairie ou un organisme public : la facture passe par Chorus Pro.",
        ]),
        ("Sources et limites", [
            f"Modèle vérifié en {VERSION} sur service-public.gouv.fr et le BOFiP (impôts). Dernière version et explications : {SITE}",
            "Ce modèle couvre les cas courants. En cas de doute, demande à ton comptable, à ta fédération ou à ta CMA.",
        ]),
    ])
    wb._sheets = [wb["À lire"], wb["1. Mes infos"], wb["2. Facture"]]
    wb.active = 0
    meta(wb, "Modèle de facture pour artisan")
    return wb


def meta(wb, title):
    wb.properties.title, wb.properties.creator = title, "Journal des Artisans"
    for ws in wb:
        ws.sheet_view.tabSelected = ws is wb.worksheets[0]


# --- Exemples remplis (entreprise et client inventés) --------------------------
EX_INFOS = dict(
    nom="Entreprise Exemple EI", adresse="1 rue du Modèle", ville="69000 Lyon", tel="04 00 00 00 00",
    mail="contact@exemple.fr", siret="000 000 000 00000", immat="RNE", tvanum="FR00 000000000",
    assureur="Assurance Exemple, 2 rue du Contrat, 75000 Paris", contrat="000000", zone="France métropolitaine",
    mediateur="Médiateur Exemple, 3 rue de l'Accord, 75000 Paris, www.exemple.fr", horaire=55,
    iban="FR00 0000 0000 0000 0000 0000 000", bic="EXEMPLEXXX")
EX_LIGNES = [
    ("Dépose de l'ancienne douche et du carrelage mural", "forfait", 1, 480, 0.1),
    ("Receveur extra-plat 120 x 80 cm, fourniture et pose", "u", 1, 620, 0.1),
    ("Paroi de douche en verre 8 mm, fourniture et pose", "u", 1, 740, 0.1),
    ("Carrelage mural grès cérame 30 x 60 cm, fourni et posé", "m²", 9.5, 78, 0.1),
    ("Mitigeur thermostatique et colonne de douche", "u", 1, 390, 0.1),
    ("Enlèvement et traitement des déchets", "forfait", 1, 120, 0.1),
]
CLIENT = "Mme Exemple\n4 avenue du Client\n69000 Lyon\n06 00 00 00 00"
EX_DEVIS = dict(
    infos=EX_INFOS, num="D2027-012", date=date(2027, 1, 11), fin=date(2027, 3, 11), debut="Semaine du 8 mars 2027",
    duree="5 jours", client=CLIENT, chantier="4 avenue du Client\n69000 Lyon\n2e étage, salle de bain",
    objet="Remplacement d'une douche dans un appartement de plus de deux ans.", lignes=EX_LIGNES, acompte=0.3,
    paiement="Acompte de 30 % à la commande, solde à la réception des travaux, par virement ou chèque.\n"
             "Devis signé au domicile : aucun paiement avant 7 jours.",
    temps="Temps passé sur place, compté au quart d'heure", deplacement="Compris dans les prix ci-dessus",
    dechets1="Environ 350 kg", dechets2="Tri sur place : gravats, verre et métal, bois et emballages. Enlèvement par l'entreprise.",
    dechets3="Déchèterie Exemple, 5 rue du Tri, 69000 Lyon (déchèterie professionnelle)", dechets4="120 € HT, compris dans le total")
EX_FACTURE = dict(
    infos=EX_INFOS, type=TYPES[2], num="2027-018", date=date(2027, 3, 12), fait=date(2027, 3, 12), echeance=date(2027, 3, 27),
    devis="D2027-012", client=CLIENT, chantier="4 avenue du Client\n69000 Lyon", nature=NATURES[2], lignes=EX_LIGNES,
    paiement="Par virement, en rappelant le numéro de la facture.",
    acomptes=[("Facture n° 2027-004 du 20/01/2027", 927.3, 92.73)])
