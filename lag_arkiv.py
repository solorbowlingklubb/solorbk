#!/usr/bin/env python3
"""Lagrer sluttresultatene fra en turnering i arkiv/. Kjøres i Actions etter hent_kamper.py.
Arkivfilen skrives når siste dag i programmet er over (og oppdateres noen dager etter, i tilfelle rettelser).
python3 lag_arkiv.py --tving  lagrer uansett dato."""
import json, os, re, sys, datetime
try: from zoneinfo import ZoneInfo; idag = datetime.datetime.now(ZoneInfo("Europe/Oslo")).date()
except Exception: idag = datetime.date.today()
K = json.load(open("innhold/resultater.json", encoding="utf-8"))
R = json.load(open("site/resultater.json", encoding="utf-8"))
datoer = [datetime.date.fromisoformat(p["dato"]) for p in K.get("program", []) if p.get("dato")]
if not datoer or not R.get("rapporter"): sys.exit("Ingen program eller resultater å arkivere")
slutt = max(datoer)
navn = K.get("turnering") or "Turnering"
slug = f"{slutt.year}-" + re.sub(r"[^a-z0-9]+", "-", navn.lower().replace("ø", "o").replace("å", "a").replace("æ", "e")).strip("-")
slug = re.sub(r"-\d{4}$", "", slug)
fil = f"arkiv/{slug}.json"
if "--tving" not in sys.argv:
    if idag <= slutt: sys.exit(f"{navn} er ikke ferdig ({slutt}). Ingenting arkivert.")
    if os.path.exists(fil) and idag > slutt + datetime.timedelta(days=3): sys.exit("Arkivert fra før.")
ut = {"navn": navn, "slug": slug, "aar": slutt.year, "dato": slutt.isoformat(), "lenke": K.get("lenke", ""),
      "rapporter": [{"tittel": r["tittel"], "tabeller": [{"overskrift": t["overskrift"], "hode": t["hode"], "rader": [x for x in t["rader"] if len(x) >= len(t["hode"])]} for t in r["tabeller"]]} for r in R["rapporter"] if r["tabeller"]]}
os.makedirs("arkiv", exist_ok=True)
ny = json.dumps(ut, ensure_ascii=False, indent=1)
if not os.path.exists(fil) or open(fil, encoding="utf-8").read() != ny:
    open(fil, "w", encoding="utf-8").write(ny); print("Arkivert:", fil)
else: print("Uendret:", fil)
