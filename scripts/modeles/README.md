# Modèles à télécharger

Les fichiers de `public/modeles/` sont **fabriqués par ces scripts** : ne pas les modifier à la main.

```bash
pip install openpyxl python-docx     # + LibreOffice et poppler-utils installés
python3 scripts/modeles/generer.py
```

- `excel.py` : devis et facture. Les textes légaux sont en haut du fichier.
- `word.py` : lettres de relance, mise en demeure, procès-verbal de réception.
- `generer.py` : écrit les fichiers, les exemples en PDF et les images d'aperçu.

Le texte des pages est dans `src/lib/modeles.ts`. Après une vérification, changer `MODELES_CHECKED_AT` dans ce
fichier et `VERSION` dans `excel.py`.

## À revérifier

| Quand | Quoi |
| --- | --- |
| Chaque début d'année | Mentions du devis et de la facture, taux de TVA (service-public.gouv.fr, BOFiP) |
| 1er septembre 2027 | Facture électronique obligatoire pour les TPE : le modèle ne sert plus pour les clients professionnels |
| Avant le 30 juin 2028 | Remplacer « art. 293 B du CGI » et « 283-2 nonies du CGI » par les références du nouveau code (CIBS) |
