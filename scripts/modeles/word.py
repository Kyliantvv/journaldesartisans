"""Modèles Word du Journal des Artisans : relances d'impayé et procès-verbal de réception."""
import re

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

NAVY = RGBColor(0x0F, 0x27, 0x44)


def new(title):
    d = Document()
    s = d.sections[0]
    s.page_width, s.page_height = Cm(21), Cm(29.7)
    s.left_margin = s.right_margin = Cm(2)
    s.top_margin, s.bottom_margin = Cm(1.8), Cm(1.6)
    st = d.styles["Normal"]
    st.font.name, st.font.size = "Arial", Pt(10.5)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), "Arial")
    lang = OxmlElement("w:lang")
    lang.set(qn("w:val"), "fr-FR")
    st.element.rPr.append(lang)
    st.paragraph_format.space_after = Pt(7)
    st.paragraph_format.line_spacing = 1.08
    d.core_properties.title, d.core_properties.author = title, "Journal des Artisans"
    return d


def write(p, text, bold=False, size=None, color=None):
    """« [à remplir] » est surligné en jaune, « **gras** » passe en gras."""
    for chunk in re.split(r"(\*\*.+?\*\*)", text):
        strong = chunk.startswith("**")
        for part in re.split(r"(\[[^\]]+\])", chunk.strip("*") if strong else chunk):
            if not part:
                continue
            run = p.add_run(part)
            run.bold = bold or strong
            if part.startswith("["):
                run.font.highlight_color = WD_COLOR_INDEX.YELLOW
            if size:
                run.font.size = Pt(size)
            if color is not None:
                run.font.color.rgb = color
    return p


def para(d, text, *, right=False, after=None, **kw):
    p = d.add_paragraph()
    if right:
        p.paragraph_format.left_indent = Cm(9.5)
    if after is not None:
        p.paragraph_format.space_after = Pt(after)
    return write(p, text, **kw)


def lines(d, items, right=False):
    for i, t in enumerate(items):
        para(d, t, right=right, after=0 if i < len(items) - 1 else 12)


def bullets(d, items):
    for t in items:
        p = d.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(2)
        write(p, t)
    d.paragraphs[-1].paragraph_format.space_after = Pt(8)


def shade(cell, color):
    e = OxmlElement("w:shd")
    for k, v in (("val", "clear"), ("color", "auto"), ("fill", color)):
        e.set(qn(f"w:{k}"), v)
    cell._tc.get_or_add_tcPr().append(e)


def grid(d, rows, widths, header=False, height=None, size=9.5):
    t = d.add_table(rows=len(rows), cols=len(widths))
    t.style, t.alignment, t.autofit = "Table Grid", WD_TABLE_ALIGNMENT.CENTER, False
    for j, w in enumerate(widths):
        t.columns[j].width = Cm(w)
    for i, row in enumerate(rows):
        if height and (i or not header):
            t.rows[i].height = Cm(height)
        for j, text in enumerate(row):
            c = t.cell(i, j)
            c.width = Cm(widths[j])
            head = header and i == 0
            for k, line in enumerate(text.split("\n")):
                p = c.paragraphs[0] if k == 0 else c.add_paragraph()
                p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(2)
                write(p, line, bold=head, size=size, color=RGBColor(255, 255, 255) if head else None)
            if head:
                shade(c, "0F2744")
    if header:
        e = OxmlElement("w:tblHeader")
        t.rows[0]._tr.get_or_add_trPr().append(e)
    d.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


def title(d, text, sub=None):
    p = para(d, text, bold=True, size=16, color=NAVY, after=2 if sub else 10)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    if sub:
        para(d, sub, size=9.5, after=8).alignment = WD_ALIGN_PARAGRAPH.CENTER


def section(d, text):
    p = para(d, text, bold=True, size=11.5, color=NAVY, after=4)
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.keep_with_next = True


def tip(d, text):
    """Encadré d'aide en haut de page, à supprimer avant l'envoi."""
    t = d.add_table(rows=1, cols=1)
    t.style = "Table Grid"
    c = t.cell(0, 0)
    shade(c, "EEF3FA")
    write(c.paragraphs[0], text, size=9)
    d.add_paragraph().paragraph_format.space_after = Pt(4)


# --- Lettres de relance --------------------------------------------------------
SENDER = ["**[Nom de ton entreprise]**", "[Adresse]", "[Code postal et ville]", "[Téléphone] · [E-mail]", "SIRET [numéro]"]
CLIENT = ["[Nom du client]", "[Adresse]", "[Code postal et ville]"]
SIGN = ["[Ton prénom et ton nom]", "[Signature]"]


def letter(doc_title, advice, subject, body, registered=False):
    d = new(doc_title)
    tip(d, f"**À supprimer avant l'envoi.** {advice} Remplace les parties en jaune.")
    lines(d, SENDER)
    lines(d, CLIENT, right=True)
    para(d, "[Ville], le [date]", right=True, after=12)
    if registered:
        para(d, "**Lettre recommandée avec accusé de réception n° [numéro]**", after=4)
    para(d, f"**Objet : {subject}**", after=10)
    para(d, "Madame, Monsieur,")
    for b in body:
        bullets(d, b) if isinstance(b, list) else grid(d, b[0], b[1], header=True) if isinstance(b, tuple) else para(d, b)
    para(d, "Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.", after=14)
    lines(d, SIGN)
    return d


def relance1():
    return letter(
        "Relance amicale",
        "À envoyer par e-mail ou par courrier quelques jours après la date limite, avec la facture en pièce jointe.",
        "facture n° [numéro], rappel",
        ["Sauf erreur de ma part, la facture n° [numéro] du [date de la facture], d'un montant de **[montant] € TTC**, "
         "n'est pas encore réglée. Elle était à payer avant le [date limite].",
         "Il s'agit peut-être d'un simple oubli. Pouvez-vous faire le règlement avant le **[nouvelle date]** ? "
         "Vous trouverez la facture en pièce jointe, avec mes coordonnées bancaires.",
         "Si vous avez déjà payé, ne tenez pas compte de ce message. Et si quelque chose bloque, appelez-moi : "
         "nous trouverons une solution."])


def relance2():
    return letter(
        "Relance ferme",
        "À envoyer une à deux semaines après la première relance restée sans réponse.",
        "facture n° [numéro] impayée, deuxième relance",
        ["Je reviens vers vous au sujet de la facture n° [numéro] du [date de la facture], d'un montant restant dû de "
         "**[montant] € TTC**. Elle devait être réglée avant le [date limite], et mon message du [date de la première relance] "
         "est resté sans réponse.",
         "Je vous demande de régler cette somme avant le **[nouvelle date]**.",
         "Si vous rencontrez une difficulté, contactez-moi avant cette date : je peux étudier un paiement en plusieurs fois, "
         "fixé par écrit. Si vous contestez une partie des travaux, dites-moi par écrit ce qui ne convient pas, et je passerai voir.",
         "Sans paiement ni réponse de votre part, je vous enverrai une mise en demeure."])


AMIABLE = ("Je reste ouvert à une solution amiable : paiement en plusieurs fois fixé par écrit, ou recours à un conciliateur de "
           "justice, qui est gratuit.")


def med_particulier():
    return letter(
        "Mise en demeure de payer, client particulier",
        "À envoyer en recommandé avec accusé de réception. Garde une copie et l'accusé : ils te serviront en cas de procédure. "
        "Tu as en principe 2 ans pour agir contre un particulier, et cette lettre n'arrête pas ce délai.",
        "MISE EN DEMEURE de payer la facture n° [numéro]",
        ["Vous avez accepté le [date de signature] mon devis n° [numéro] pour les travaux suivants : [nature des travaux], "
         "réalisés au [adresse du chantier]. Ces travaux sont terminés depuis le [date].",
         "Malgré mes relances du [date] et du [date], la somme suivante reste impayée :",
         ([["Facture", "Date", "À payer avant le", "Reste dû"], ["n° [numéro]", "[date]", "[date limite]", "[montant] € TTC"]],
          [4.5, 3.8, 4.2, 4.5]),
         "En conséquence, je vous **mets en demeure** de me payer la somme de **[montant] € TTC** dans un délai de "
         "**[15] jours** à compter de la réception de cette lettre.",
         "À compter de cette mise en demeure, la somme due produit des intérêts au taux légal.",
         "Sans paiement dans ce délai, je pourrai engager sans autre avis une procédure de recouvrement : procédure simplifiée "
         "menée par un commissaire de justice ou demande d'injonction de payer auprès du tribunal.",
         AMIABLE + " Vous pouvez aussi saisir gratuitement mon médiateur de la consommation : [nom, adresse et site internet du médiateur].",
         "Pièces jointes : copie du devis signé, copie de la facture, copie des relances."], registered=True)


def med_pro():
    return letter(
        "Mise en demeure de payer, client professionnel",
        "À envoyer en recommandé avec accusé de réception. Indemnité : 40 € par facture en retard. Pénalités : prends le taux écrit "
        "sur ta facture ou, à défaut de taux supérieur, trois fois le taux d'intérêt légal (Banque de France). "
        "Calcul : montant TTC x taux x jours de retard / 365.",
        "MISE EN DEMEURE de payer la facture n° [numéro]",
        ["Vous m'avez commandé le [date], par le devis ou bon de commande n° [numéro], les travaux suivants : [nature des travaux], "
         "réalisés au [adresse du chantier].",
         "Malgré mes relances du [date] et du [date], vous restez me devoir :",
         ([["Détail", "Montant"], ["Facture n° [numéro] du [date], à payer avant le [date limite]", "[montant] € TTC"],
           ["Pénalités de retard : [nombre] jours au taux de [taux] % par an", "[montant] €"],
           ["Indemnité forfaitaire pour frais de recouvrement", "[40] €"], ["**Total à payer**", "**[total] €**"]], [12, 5]),
         "Les pénalités et l'indemnité forfaitaire sont prévues par l'article L441-10 du code de commerce. Les pénalités "
         "continuent de courir jusqu'au paiement complet.",
         "En conséquence, je vous **mets en demeure** de me payer la somme de **[total] €** dans un délai de **[8] jours** à "
         "compter de la réception de cette lettre.",
         "Sans paiement dans ce délai, je pourrai engager sans autre avis une procédure de recouvrement, notamment une demande "
         "d'injonction de payer auprès du tribunal compétent.",
         "Pièces jointes : copie du devis ou du bon de commande, copie de la facture, copie des relances."], registered=True)


# --- Procès-verbal de réception --------------------------------------------------
def pv(blank=False):
    """blank=True : version à imprimer et à remplir au stylo (pointillés au lieu des zones jaunes)."""
    d = new("Procès-verbal de réception de travaux")
    d.sections[0].top_margin = d.sections[0].bottom_margin = Cm(1.3)
    f = (lambda text, dots=40: "." * dots) if blank else (lambda text, dots=0: f"[{text}]")

    title(d, "Procès-verbal de réception de travaux", "Article 1792-6 du code civil. À établir en deux exemplaires, un pour chaque signataire.")
    grid(d, [["Le client (maître de l'ouvrage)", "L'entreprise"],
             [f"Nom : {f('nom')}\nAdresse : {f('adresse', 36)}\n{f('code postal et ville', 50)}",
              f"Nom : {f('nom')}\nAdresse : {f('adresse', 36)}\nSIRET : {f('numéro', 38)}"]], [8.5, 8.5], header=True)
    para(d, f"**Adresse du chantier :** {f('adresse complète', 95)}", after=4)
    para(d, f"**Devis ou marché :** n° {f('numéro', 25)} du {f('date', 25)}, avenants : {f('numéros ou « aucun »', 30)}", after=4)
    para(d, f"**Travaux réalisés :** {f('nature des travaux', 98)}", after=4)
    section(d, "Décision du client")
    para(d, f"Après avoir visité le chantier avec l'entreprise le {f('date de la visite', 25)}, le client déclare :", after=3)
    for t in [f"☐  accepter les travaux **sans réserve**, avec effet au {f('date de réception', 25)} ;",
              f"☐  accepter les travaux **avec les réserves** ci-dessous, avec effet au {f('date de réception', 25)} ;",
              f"☐  **refuser** la réception, pour les raisons suivantes : {f('raisons précises', 52)}"]:
        para(d, t, after=3)
    section(d, "Réserves")
    grid(d, [["N°", "Défaut constaté et endroit précis", "Travaux à faire", "À corriger avant le"]] +
         [[str(i), "", "", ""] for i in range(1, 7)], [1, 7.2, 5.3, 3.5], header=True, height=1.1)
    section(d, "Documents remis au client")
    para(d, "☐ Attestation d'assurance décennale    ☐ Notices et garanties des appareils    ☐ Clés, codes, télécommandes    "
            f"☐ Autre : {f('à préciser', 25)}", size=9.5)
    section(d, "Ce que la réception déclenche")
    para(d, "La date de réception fait démarrer la garantie de parfait achèvement (1 an), la garantie de bon fonctionnement des "
            "équipements (2 ans) et la garantie décennale (10 ans). Les défauts visibles non notés ci-dessus sont considérés "
            "comme acceptés. Les réserves sont corrigées par l'entreprise dans les délais fixés d'un commun accord.", size=9.5)
    p = para(d, f"Fait à {f('ville', 30)}, le {f('date', 25)}", after=5)
    p.paragraph_format.keep_with_next = True
    grid(d, [["Le client\nNom et signature", "L'entreprise\nNom et signature"]], [8.5, 8.5], height=2.2)

    d.paragraphs[-1].add_run().add_break(WD_BREAK.PAGE)
    title(d, "Levée des réserves", "À remplir quand les défauts notés dans le procès-verbal ont été corrigés.")
    grid(d, [["Le client", "L'entreprise"], [f"Nom : {f('nom')}", f"Nom : {f('nom')}"]], [8.5, 8.5], header=True)
    para(d, f"**Adresse du chantier :** {f('adresse complète', 95)}")
    para(d, f"**Procès-verbal de réception du :** {f('date', 30)}")
    para(d, f"Le client a vérifié les corrections le {f('date', 30)} et constate que :")
    para(d, "☐  **toutes les réserves** sont levées ;", after=3)
    para(d, "☐  seules les réserves suivantes sont levées :")
    grid(d, [["N° de la réserve", "Corrigée le", "Observations"]] + [["", "", ""] for _ in range(6)], [3.5, 3.5, 10], header=True, height=1)
    para(d, f"Réserves qui restent à corriger, et nouvelle date limite : {f('numéros et date, ou « aucune »', 65)}")
    para(d, "La levée des réserves ne change pas la date de réception des travaux, ni la durée des garanties.", size=9.5)
    para(d, f"Fait à {f('ville', 30)}, le {f('date', 25)}, en deux exemplaires", after=6)
    grid(d, [["Le client\nNom et signature", "L'entreprise\nNom et signature"]], [8.5, 8.5], height=3)
    return d
