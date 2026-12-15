# Solør Bowlingklubb, nettside

Statisk nettside som bygges av GitHub Actions og publiseres på GitHub Pages.

- `innhold/` – kilden: tekster, stil, skript og data (rediger her)
- `bygg.py` – lager hele nettsiden i `site/` fra `innhold/`
- `hent_kamper.py` – henter kamper, tabeller, resultater og nyheter (kjøres av Actions)
- `site/` – den ferdige siden og bildene (`site/bilder`, `site/filer`)
- `nyheter/` – nyhetssaker som tekstfiler
- `google-skjema.gs` – koden som limes inn i Google Apps Script (skjema, innlogging, admin)
- `.github/workflows/kamper.yml` – automatisk oppdatering og publisering
- `LESMEG.txt` – steg-for-steg-forklaring

Ingenting privat (medlemsliste, snitt, koder) skal ligge i dette repoet.
