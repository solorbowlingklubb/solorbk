#!/usr/bin/env python3
"""Henter Solør sine ligakamper og tabeller (data.bowling.no) til site/.
Bruk: python3 hent_kamper.py        (kun standardbiblioteket)
Feiler skriptet, publiseres ingenting nytt."""
import json, os, re, sys, datetime as dt, urllib.request
from html import unescape
from html.parser import HTMLParser
from zoneinfo import ZoneInfo

SESONG = 2026   # 2026 = sesongen 2026/2027. Endre hver høst, sammen med liga-ID-ene.
LIGAER = {1672: "Eliteserien herrer", 1677: "2. div. avd. B", 1684: "3. div. Øst 1 avd. B",
          1704: "1. div. ungdom", 1689: "2. div. veteran", 1690: "3. div. veteran"}
BASE = "https://data.bowling.no/ligaspill/resultater/"
# Adressen til Google-tjenesten (slutter på /exec). Nyheter skrevet på nettsiden (Admin, Skriv nyheter) hentes herfra.
SKJEMA_URL = "https://script.google.com/macros/s/AKfycbzxj5UM7Uml9COhJMgwNq8MR7h3cA0NWbpW_RREI5rtgM-kqm3AkcheTsHhVM2jFC97Pg/exec"
LAG = re.compile(r"^Solør( BK)?( \d)?$")

class Rader(HTMLParser):
    """Deler siden i <li>-rader med tekst og lenker."""
    def __init__(self):
        super().__init__(); self.rader = []; self.rad = None; self.lenke = None
    def slutt(self):
        if self.rad: self.rader.append(self.rad)
        self.rad = None; self.lenke = None
    def handle_starttag(self, tag, attrs):
        if tag in ("li", "tr"): self.slutt(); self.rad = {"tekst": [], "lenker": []}
        elif tag == "a" and self.rad is not None:
            self.lenke = [dict(attrs).get("href") or "", ""]; self.rad["lenker"].append(self.lenke)
    def handle_endtag(self, tag):
        if tag in ("li", "tr", "ul", "table"): self.slutt()
        elif tag == "a": self.lenke = None
    def handle_data(self, data):
        if self.rad is None: return
        self.rad["tekst"].append(data)
        if self.lenke: self.lenke[1] += data

def tolk(html, liga, sesong=SESONG):
    p = Rader(); p.feed(html); p.slutt()
    kamper = {}
    for rad in p.rader:
        ids = [m.group(1) for h, _ in rad["lenker"] if (m := re.search(r"VisKampRes\.php\?kamp=(\d+)", h))]
        if not ids: continue
        lag = [t.strip() for h, t in rad["lenker"]
               if "VisKampRes" not in h and ".pdf" not in h.lower() and re.search(r"[A-Za-zÆØÅæøå]{2}", t)]
        if len(lag) < 2 or not (LAG.match(lag[0]) or LAG.match(lag[1])): continue
        tekst = " ".join(" ".join(rad["tekst"]).split())
        k = {"id": ids[0], "liga": liga, "hjemme": lag[0], "borte": lag[1], "dato": None, "tid": None,
             "pinner": None, "poeng": None, "strøket": "strøket" in tekst.lower()}
        if m := re.search(r"(\d\d)\.(\d\d)\.?\s*kl\.?\s*(\d\d)[.:]?(\d\d)", tekst):
            dag, mnd = int(m[1]), int(m[2])
            k["dato"] = dt.date(sesong if mnd >= 7 else sesong + 1, mnd, dag).isoformat()
            k["tid"] = f"{m[3]}:{m[4]}"
        if m := re.search(r"\b(\d{4})\s*[-–]\s*(\d{4})\b", tekst): k["pinner"] = f"{m[1]}–{m[2]}"
        elif m := re.search(r"\b(\d{4})\s+(\d{4})\b", tekst): k["pinner"] = f"{m[1]}–{m[2]}"
        if m := re.search(r"\b(\d{1,2},\d)\s*[-–]?\s*(\d{1,2},\d)\b", tekst): k["poeng"] = f"{m[1]}–{m[2]}"
        kamper[k["id"]] = k
    return list(kamper.values())

class Tabell(HTMLParser):
    """Samler tabellrader: tekstbiter per celle og spiller-ID."""
    def __init__(self):
        super().__init__(); self.rader = []; self.celle = None
    def handle_starttag(self, tag, attrs):
        if tag == "tr": self.rader.append({"celler": [], "id": None, "lenker": []}); self.celle = None
        elif tag in ("td", "th") and self.rader: self.celle = []; self.rader[-1]["celler"].append(self.celle)
        elif tag == "a" and self.rader:
            self.rader[-1]["lenker"].append(dict(attrs).get("href") or "")
            if m := re.search(r"/snitt/spiller/(\d+)", dict(attrs).get("href") or ""): self.rader[-1]["id"] = m[1]
    def handle_endtag(self, tag):
        if tag in ("td", "th", "tr", "table"): self.celle = None
    def handle_data(self, data):
        if self.celle is not None and data.strip(): self.celle.append(" ".join(data.split()))

KOLONNER = {"pl": "Pl.", "lag": "Lag", "k": "K", "snitt": "Snitt", "banep": "Banep.", "kampp": "Kampp."}

def tolk_tabell(html):
    """Finner ligatabellen ut fra kolonneoverskriftene."""
    p = Tabell(); p.feed(html)
    hode, ut = None, []
    for rad in p.rader:
        celler = [" ".join(c) for c in rad["celler"]]
        if "Lag" in celler and "Pl." in celler:
            if ut: break
            hode = celler
        elif hode and len(celler) == len(hode) and celler[hode.index("Pl.")].rstrip(".").isdigit():
            r = dict(zip(hode, celler))
            ut.append({k: r.get(v, "") for k, v in KOLONNER.items()})
        elif ut: break
    return ut

# Deltakerliste på BowlingRes. Bytt adressen for neste turnering.
PAMELDTE_URL = ("https://www.bowlingres.no/turneringer/2026/solropen2026mcnr6/"
                "report/segment/17821/participantsbyclub")

def tolk_pameldte(html):
    """Teller spillere (unike lisenser) og starter for Solør. Ingen navn lagres."""
    p = Tabell(); p.feed(html)
    hode, lisenser, starter = None, set(), 0
    for rad in p.rader:
        celler = [" ".join(c) for c in rad["celler"]]
        if "Lisens" in celler and "Klubb" in celler: hode = celler
        elif hode and len(celler) == len(hode) and celler[hode.index("Klubb")].startswith("Solør"):
            lisenser.add(celler[hode.index("Lisens")]); starter += 1
    return {"spillere": len(lisenser), "starter": starter}

class Resultatside(HTMLParser):
    """Speiler alle tabeller på en BowlingRes-rapport sammen med nærmeste overskrift over."""
    def __init__(self):
        super().__init__(); self.tabeller = []; self.stack = []; self.rad = None; self.celle = None
        self.overskrift = ""; self.tekst = None; self.fett = []; self.span = {}
    @staticmethod
    def er_fett(tag, attrs):
        a = dict(attrs); s = (a.get("style") or "").lower(); k = (a.get("class") or "").lower()
        return tag in ("b", "strong") or bool(re.search(r"font-weight:\s*(bold|[6-9]00)", s)) or bool(re.search(r"\b(fw-bold|font-bold|bold|fet|turbo)\b", k))
    def handle_starttag(self, tag, attrs):
        if tag not in ("br", "img", "hr", "input", "meta", "link"): self.fett.append((tag, self.er_fett(tag, attrs)))
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6", "caption"): self.tekst = []
        elif tag == "table": self.stack.append({"overskrift": self.overskrift, "rader": []}); self.span = {}
        elif tag == "tr" and self.stack: self.rad = []; self.celle = None
        elif tag in ("td", "th") and self.rad is not None:
            self._fyll_span()
            self.celle = []; self.rad.append(self.celle)
            try: n = int(dict(attrs).get("rowspan") or 1)
            except ValueError: n = 1
            if n > 1: self.span[len(self.rad) - 1] = n - 1
    def _fyll_span(self):
        """Celler med rowspan fra raden over hører til også denne raden: sett inn tomme celler så kolonnene står riktig (start nr. 2 i «alle starter»)."""
        while self.span.get(len(self.rad), 0) > 0:
            self.span[len(self.rad)] -= 1; self.rad.append([])
    def handle_endtag(self, tag):
        for i in range(len(self.fett) - 1, -1, -1):
            if self.fett[i][0] == tag: del self.fett[i:]; break
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6", "caption") and self.tekst is not None:
            if t := " ".join(" ".join(self.tekst).split()): self.overskrift = t
            self.tekst = None
        elif tag in ("td", "th"): self.celle = None
        elif tag == "tr" and self.rad is not None and self.stack:
            while any(v > 0 for v in self.span.values()) and len(self.rad) <= max(k for k, v in self.span.items() if v > 0): self._fyll_span() if self.span.get(len(self.rad), 0) > 0 else self.rad.append([])
            fet = [bool(x) and all(b for _, b in x) for x in self.rad]
            if all(fet[n] for n, x in enumerate(self.rad) if x): fet = [False] * len(fet)      # hele raden er fet: da sier det ingenting
            c = [(("**" + t + "**") if f and t else t) for t, f in ((" ".join(" ".join(s for s, _ in x).split()), fet[n]) for n, x in enumerate(self.rad))]
            if any(c): self.stack[-1]["rader"].append(c)
            self.rad = None
        elif tag == "table" and self.stack: self.tabeller.append(self.stack.pop())
    def handle_data(self, data):
        if self.celle is not None and data.strip(): self.celle.append((data.strip(), any(b for _, b in self.fett)))
        elif self.tekst is not None and data.strip(): self.tekst.append(data.strip())

def tolk_resultater(html):
    """[{overskrift, hode, rader}] for hver tabell med en kolonne som heter Navn og en som heter Total/Sum."""
    p = Resultatside(); p.feed(html); ut = []
    for t in p.tabeller:
        rader = t["rader"]
        i = next((n for n, r in enumerate(rader) if "Navn" in r and ({"Total", "Sum"} & set(r))), None)
        if i is None: continue
        ut.append({"overskrift": t["overskrift"], "hode": rader[i], "rader": rader[i + 1:i + 401]})
    return ut

def hent_resultater():
    """Henter rapportene i innhold/resultater.json, og Early Bird-lista (ligger fast: hentes bare én gang og beholdes).
    Mislykkes en rapport, beholdes forrige versjon av den."""
    with open("innhold/resultater.json", encoding="utf-8") as f: konf = json.load(f)
    try:
        with open("site/resultater.json", encoding="utf-8") as f: gammel = {(r["tittel"], r["url"]): r for r in json.load(f).get("rapporter", [])}
    except (OSError, ValueError): gammel = {}
    rapporter = [dict(r) for r in konf["rapporter"]]
    eb = konf.get("early_bird") or {}
    if eb.get("url"): rapporter.append({"tittel": "Early Bird", "url": eb["url"], "fast": True})
    ut = []
    for r in rapporter:
        nøkkel = (r["tittel"], r["url"])
        if r.get("fast") and os.path.exists("innhold/early_bird.json"):   # frosset Early Bird-liste, lagt inn i repoet
            with open("innhold/early_bird.json", encoding="utf-8") as f: ut.append(json.load(f))
            continue
        if r.get("fast") and gammel.get(nøkkel, {}).get("fast"): ut.append(gammel[nøkkel]); continue
        try:
            tabeller = tolk_resultater(hent(r["url"]))
            if not tabeller: raise RuntimeError("fant ingen resultattabeller")
            ut.append({"tittel": r["tittel"], "url": r["url"], "tabeller": tabeller, **({"fast": True} if r.get("fast") else {})})
            print(f"Resultater {r['tittel']}: {len(tabeller)} tabeller")
        except Exception as feil:
            print(f"ADVARSEL: kunne ikke hente {r['tittel']}: {feil}")
            if nøkkel in gammel: ut.append(gammel[nøkkel])
    if ut:
        nå = dt.datetime.now(ZoneInfo("Europe/Oslo"))
        lagre("site/resultater.json", {"rapporter": ut, "klokka": nå.strftime("%H:%M"), "dato": nå.date().isoformat()})

def hent_turneringsfiler(turneringer):
    """Plakat, oljeprofil, logo, sponsorlogoer og lotteribilde lastet opp i admin -> site/bilder/tur-<id>-<type>.<jpg|png> eller site/filer/tur-<id>-<type>.pdf.
    Slettede og fjernede filer ryddes bort. Mislykkes en nedlasting, beholdes forrige fil."""
    import base64
    os.makedirs("site/filer", exist_ok=True)
    mimer = {"jpg": "data:image/jpeg;base64,", "png": "data:image/png;base64,", "pdf": "data:application/pdf;base64,"}
    ønsket = set()
    for t in turneringer:
        if not re.fullmatch(r"t\d{6,16}", str(t.get("id", ""))): continue
        filer = [("plakat", t.get("plakat_fil")), ("olje", t.get("olje_fil")), ("logo", t.get("logo_fil")), ("lotteri", (t.get("lotteri") or {}).get("fil"))]
        filer += [(f"sp{s.get('slot')}", s.get("fil")) for s in t.get("sponsorer") or [] if str(s.get("slot")) in "1234"]
        for type_, ext in filer:
            if ext not in mimer: continue
            mappe = "filer" if ext == "pdf" else "bilder"
            fil = f"{mappe}/tur-{t['id']}-{type_}.{ext}"; ønsket.add(fil)
            try:
                d = hent_json(SKJEMA_URL + f"?del=turfil&id={t['id']}&type={type_}").get("fil", "")
                if not d.startswith(mimer[ext]): raise RuntimeError("Google ga ikke filen")
                with open("site/" + fil, "wb") as f: f.write(base64.b64decode(d[len(mimer[ext]):]))
            except Exception as feil:
                print(f"ADVARSEL: kunne ikke hente {type_} for {t['id']}: {feil}")
    for mappe in ("bilder", "filer"):
        for f in os.listdir("site/" + mappe):
            if f.startswith("tur-") and f"{mappe}/{f}" not in ønsket: os.remove(f"site/{mappe}/{f}")
    print(f"Turneringsfiler: {len(ønsket)}")

def utvid_rapporter(rapporter):
    """En lenke til hele turneringen (…/turneringer/2026/navn) byttes med rapportene for alle segmentene, hvis de kan finnes."""
    ut = []
    for r in rapporter:
        m = re.fullmatch(r"(https://www\.bowlingres\.no/turneringer/\d{4}/[A-Za-z0-9_\-]+)/?", r["url"])
        if m:
            seg = []
            for side in ("/resultater", "/deltagere"):
                try: seg += re.findall(r"report/segment/(\d+)", hent(m[1] + side))
                except Exception: pass
            seg = list(dict.fromkeys(seg))
            if seg:
                ut += [{"tittel": r["tittel"] if len(seg) == 1 else f"{r['tittel']} {i + 1}", "url": f"{m[1]}/report/segment/{n}/standard"} for i, n in enumerate(seg)]
                continue
            print(f"ADVARSEL: fant ingen rapporter på {r['url']}. Lim inn lenken til selve rapporten (…/report/segment/…/standard)")
        ut.append(r)
    return ut

def hent_turneringsresultater(turneringer):
    """Live-resultater for turneringer der styret har huket av for det i admin -> site/resultater_turneringer.json.
    Mislykkes en rapport, beholdes forrige versjon av den."""
    try:
        with open("site/resultater_turneringer.json", encoding="utf-8") as f: gammel = json.load(f).get("turneringer", {})
    except (OSError, ValueError): gammel = {}
    idag = dt.datetime.now(ZoneInfo("Europe/Oslo")).date().isoformat()
    ut = {}
    for t in turneringer:
        live = t.get("live") or {}
        if not live.get("ja") or idag > (live.get("vis_til") or "9999") or not re.fullmatch(r"t\d{6,16}", str(t.get("id", ""))): continue
        eb = (live.get("early_bird") or {}).get("url")
        rapporter = utvid_rapporter([dict(r) for r in live.get("rapporter", [])])
        if eb: rapporter.append({"tittel": "Early Bird", "url": eb})
        hoved = live.get("hoved") or (rapporter[0]["tittel"] if rapporter else "")
        if rapporter and hoved not in {r["tittel"] for r in rapporter}: hoved = rapporter[0]["tittel"]
        g = {(r["tittel"], r["url"]): r for r in gammel.get(t["id"], {}).get("rapporter", [])}
        liste = []
        for r in rapporter:
            try:
                tabeller = tolk_resultater(hent(r["url"]))
                if not tabeller: raise RuntimeError("fant ingen resultattabeller")
                liste.append({"tittel": r["tittel"], "url": r["url"], "tabeller": tabeller})
                print(f"Resultater {t['navn']} / {r['tittel']}: {len(tabeller)} tabeller")
            except Exception as feil:
                print(f"ADVARSEL: kunne ikke hente {t.get('navn')} / {r['tittel']}: {feil}")
                if (r["tittel"], r["url"]) in g: liste.append(g[(r["tittel"], r["url"])])
        if liste:
            nå = dt.datetime.now(ZoneInfo("Europe/Oslo"))
            ut[t["id"]] = {"hoved": hoved, "rapporter": liste, "klokka": nå.strftime("%H:%M"), "dato": nå.date().isoformat()}
    lagre("site/resultater_turneringer.json", {"turneringer": ut})

def hent(url):
    req = urllib.request.Request(url, headers={"User-Agent": "SolorBK-hjemmeside"})
    with urllib.request.urlopen(req, timeout=30) as svar:
        rå, tegnsett = svar.read(), svar.headers.get_content_charset()
    try: return rå.decode(tegnsett or "utf-8")
    except UnicodeDecodeError: return rå.decode("latin-1")

def lagre(fil, data):
    with open(fil, "w", encoding="utf-8") as f:
        json.dump({"oppdatert": dt.date.today().isoformat(), **data}, f, ensure_ascii=False, indent=1)

KLUBB_URL = "https://data2.bowling.no/bowlingklubber/122"   # klubbsiden: verv, turneringer, medlemstall

def isodato(t):
    if m := re.search(r"(\d{4})-(\d\d)-(\d\d)", t): return m[0]
    if m := re.search(r"(\d\d)\.(\d\d)\.(\d{4})", t): return f"{m[3]}-{m[2]}-{m[1]}"
    return None

def tolk_klubb(html):
    """Gir bare de delene som faktisk ble funnet. Medlemsnavn hentes ikke."""
    tekst = " ".join(re.sub(r"<[^>]+>", " ", html).split())
    ut = {}
    if m := re.search(r"Stiftet\D{0,40}?(\d{4}-\d\d-\d\d|\d\d\.\d\d\.\d{4})", tekst): ut["stiftet"] = isodato(m[1])
    if m := re.search(r"har totalt (\d+) medlemmer.{0,80}?(\d+) (?:er )?gyldige", tekst): ut["medlemmer"], ut["gyldige"] = int(m[1]), int(m[2])
    p = Tabell(); p.feed(html)
    hode, verv, turneringer = [], [], []
    for rad in p.rader:
        c = [" ".join(x) for x in rad["celler"]]
        if {"Navn", "Enhet", "Rolle"} <= set(c) or {"Turnering", "Fra", "Til"} <= set(c): hode = c; continue
        if not hode or len(c) != len(hode): continue
        r = dict(zip(hode, c))
        if "Enhet" in r:
            if r["Navn"] and r["Enhet"] and r["Rolle"]: verv.append({"navn": r["Navn"], "enhet": r["Enhet"], "rolle": r["Rolle"]})
            continue
        nr = next((m[1] for h in rad["lenker"] if (m := re.search(r"/terminliste/turneringer/(\d+)", h))), None)
        fra, til = isodato(r["Fra"]), isodato(r["Til"])
        if nr and fra and til:
            turneringer.append({"id": nr, "navn": r["Turnering"], "hall": r.get("Hall", ""), "fra": fra, "til": til,
                                "kontakt": r.get("Kontakt", ""), "url": "https://data2.bowling.no/terminliste/turneringer/" + nr})
    if verv: ut["verv"] = verv
    if turneringer: ut["turneringer"] = turneringer
    return ut

def hent_klubbdata():
    """Deler som ikke blir funnet beholder forrige verdi."""
    ny = tolk_klubb(hent(KLUBB_URL))
    mangler = {"stiftet", "medlemmer", "verv", "turneringer"} - set(ny)
    if mangler: print(f"ADVARSEL: fant ikke {', '.join(sorted(mangler))} på klubbsiden")
    if ny:
        with open("site/klubbdata.json", encoding="utf-8") as f: gammel = json.load(f)
        lagre("site/klubbdata.json", {**gammel, **ny, "oppdatert": dt.date.today().isoformat()})

def _ics(t):
    return str(t).replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")

def _brett(linje):   # maks 75 byte per linje, fortsettelse med mellomrom
    ut, b = [], linje.encode("utf-8")
    while len(b) > 75:
        i = 75
        while (b[i] & 0xC0) == 0x80: i -= 1
        ut.append(b[:i].decode("utf-8")); b = b" " + b[i:]
    ut.append(b.decode("utf-8")); return "\r\n".join(ut)

def lag_ics(turneringer_google=None):
    """Kalenderabonnement for Solør: egne turneringer, Solør-kamper med dato, aktivitet i terminlisten og ungdomstrening.
    Bare åpne opplysninger (aldri laguttak). Filen: site/solor-bk.ics"""
    def les(fil, standard):
        try:
            with open(fil, encoding="utf-8") as f: return json.load(f)
        except (OSError, ValueError): return standard
    ev, sett = [], set()
    def hel(uid, navn, fra, til, sted="", tekst=""):   # heldags, til-dato er med
        try: slutt = (dt.date.fromisoformat(til) + dt.timedelta(days=1)).strftime("%Y%m%d")
        except ValueError: return
        n = (navn, fra)
        if n in sett: return
        sett.add(n)
        ev.append(["UID:" + uid + "@solorbk.no", "DTSTART;VALUE=DATE:" + fra.replace("-", ""), "DTEND;VALUE=DATE:" + slutt,
                   "SUMMARY:" + _ics(navn)] + (["LOCATION:" + _ics(sted)] if sted else []) + (["DESCRIPTION:" + _ics(tekst)] if tekst else []))
    egne_datoer = set()
    egne = turneringer_google if turneringer_google else les("innhold/turneringer.json", [])
    for t in egne:
        if t.get("vis", "ja") == "nei" or not t.get("fra"): continue
        egne_datoer.add((t["fra"], t.get("til") or t["fra"]))
        hel("tur-" + str(t.get("id")), t.get("navn", "Turnering"), t["fra"], t.get("til") or t["fra"], t.get("sted", ""), "Les mer på https://solorbk.no/turneringer.html")
    for a in les("site/terminliste.json", {}).get("aktiviteter", []):
        tekst = (a.get("arrangor", "") + " " + a.get("sted", "") + " " + a.get("navn", "")).lower()
        if re.search(r"5'er cup", tekst) and not re.search(r"solør|flisa", tekst): continue
        if re.search(r"solør|flisa", tekst) and (a["fra"], a.get("til") or a["fra"]) not in egne_datoer:
            hel("term-" + re.sub(r"\W", "", a["navn"]) + a["fra"], a["navn"], a["fra"], a.get("til") or a["fra"], a.get("sted", ""))
    for k in les("site/kamper.json", {}).get("kamper", []):
        if not k.get("dato") or k.get("strøket"): continue
        if not (k["hjemme"].startswith("Solør") or k["borte"].startswith("Solør")): continue
        navn = f'{k["hjemme"]} – {k["borte"]}'
        if k.get("tid"):
            h, m = (int(x) for x in k["tid"].split(":"))
            d = dt.datetime.fromisoformat(k["dato"] + f"T{h:02d}:{m:02d}:00")
            slutt = d + dt.timedelta(hours=3)
            ev.append(["UID:kamp-" + str(k["id"]) + "@solorbk.no", "DTSTART;TZID=Europe/Oslo:" + d.strftime("%Y%m%dT%H%M%S"),
                       "DTEND;TZID=Europe/Oslo:" + slutt.strftime("%Y%m%dT%H%M%S"), "SUMMARY:" + _ics("Kamp: " + navn), "DESCRIPTION:" + _ics(k.get("liga", ""))])
        else:
            hel("kamp-" + str(k["id"]), "Kamp: " + navn, k["dato"], k["dato"], "", k.get("liga", ""))
    info = les("innhold/klubbinfo.json", {})
    m = re.match(r"\s*(tirsdag|mandag|onsdag|torsdag|fredag|lørdag|søndag)(?:\s+og\s+(tirsdag|mandag|onsdag|torsdag|fredag|lørdag|søndag))?\D+(\d{1,2})\s*[–-]\s*(\d{1,2})", (info.get("ungdom_nar") or "").lower())
    if m:
        kode = {"mandag": "MO", "tirsdag": "TU", "onsdag": "WE", "torsdag": "TH", "fredag": "FR", "lørdag": "SA", "søndag": "SU"}
        dager = ",".join(kode[x] for x in m.groups()[:2] if x)
        start = dt.date.today(); h1, h2 = int(m[3]), int(m[4])
        ev.append(["UID:ungdom@solorbk.no", f"DTSTART;TZID=Europe/Oslo:{start.strftime('%Y%m%d')}T{h1:02d}0000", f"DTEND;TZID=Europe/Oslo:{start.strftime('%Y%m%d')}T{h2:02d}0000",
                   f"RRULE:FREQ=WEEKLY;BYDAY={dager};UNTIL={(start + dt.timedelta(days=200)).strftime('%Y%m%d')}T220000Z", "SUMMARY:Ungdomstrening",
                   "LOCATION:" + _ics(info.get("ungdom_hvor", ""))])
    stempel = dt.datetime.utcnow().strftime("%Y%m%dT%H%M%SZ")
    rader = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Solør Bowlingklubb//solorbk.no//NO", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
             "X-WR-CALNAME:Solør Bowlingklubb", "X-WR-TIMEZONE:Europe/Oslo", "REFRESH-INTERVAL;VALUE=DURATION:PT6H", "X-PUBLISHED-TTL:PT6H",
             "BEGIN:VTIMEZONE", "TZID:Europe/Oslo", "BEGIN:STANDARD", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "END:STANDARD",
             "BEGIN:DAYLIGHT", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "END:DAYLIGHT", "END:VTIMEZONE"]
    for e in ev: rader += ["BEGIN:VEVENT", "DTSTAMP:" + stempel] + e + ["END:VEVENT"]
    rader.append("END:VCALENDAR")
    with open("site/solor-bk.ics", "w", encoding="utf-8", newline="") as f: f.write("\r\n".join(_brett(r) for r in rader) + "\r\n")
    print(f"Kalenderfil: {len(ev)} hendelser")


TERMINLISTE_URL = "https://data2.bowling.no/terminliste"   # én side per måned: /terminliste/2026-12-01
KRETS = "IBK"                                                 # Innlandet Bowlingkrets

def tolk_terminliste(html):
    """Rader med Navn, Fra, Til, Arrangør, Sted og Krets."""
    ut = []
    for rad in re.findall(r"<tr\b.*?</tr>", html, re.S | re.I):
        c = [re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", x))).strip() for x in re.findall(r"<t[dh]\b.*?</t[dh]>", rad, re.S | re.I)]
        if len(c) >= 6 and all(re.fullmatch(r"\d{4}-\d\d-\d\d", d) for d in c[1:3]):
            ut.append({"navn": c[0], "fra": c[1], "til": c[2], "arrangor": c[3], "sted": c[4], "krets": c[5]})
    return ut

def hent_terminliste():
    """Henter alle månedene som terminlisten lenker til. Feiler noe, beholdes forrige fil."""
    maaneder = sorted(set(re.findall(r"/terminliste/(\d{4}-\d\d-\d\d)", hent(TERMINLISTE_URL))))
    if not maaneder: raise RuntimeError("fant ingen måneder")
    funnet = {}
    for m in maaneder:
        for a in tolk_terminliste(hent(f"{TERMINLISTE_URL}/{m}")):
            if a["krets"] == KRETS: funnet[(a["navn"], a["fra"], a["til"])] = {k: v for k, v in a.items() if k != "krets"}
    if not funnet: raise RuntimeError("fant ingen aktiviteter i kretsen")
    lagre("site/terminliste.json", {"oppdatert": dt.date.today().isoformat(), "aktiviteter": sorted(funnet.values(), key=lambda a: (a["fra"], a["navn"]))})
    print(f"Terminliste: {len(funnet)} aktiviteter fra {len(maaneder)} måneder")

AVDELING = {1672: 2, 1677: 2, 1684: 2, 1704: 18, 1689: 4, 1690: 4}   # midtre del av adressen på data2.bowling.no
SIDE = "https://data2.bowling.no/liga/sesong/{sesong}/{avd}/{id}"

def tall_i(t):
    return re.sub(r"[^\d]", "", t or "")

def tabeller_i(html):
    """Alle <table> på siden som rader av celletekster, med lenker per rad."""
    ut = []
    p = Tabell(); p.feed(re.sub(r"<script.*?</script>", "", html, flags=re.S | re.I))
    for rad in p.rader:
        ut.append(([" ".join(c) for c in rad["celler"]], rad["lenker"]))
    return ut

def tolk_runder(html):
    """ID-ene til rundene (nummerert i rekkefølge) fra sidens egen rundevelger."""
    m = re.search(r'pages\\?":\[((?:\{\\?"id\\?":\d+\},?)+)\]', html)
    return re.findall(r"\d+", m[1]) if m else []

def tolk_runde(html, liga, sesong=SESONG):
    """Solør-kampene på en rundeside: «Runde N (fra - til)» og rader med lag, pinner og poeng."""
    ut, runde = [], None
    for celler, lenker in tabeller_i(html):
        if len(celler) == 1 and (m := re.match(r"Runde (\d+) \((\d{4}-\d\d-\d\d) - (\d{4}-\d\d-\d\d)\)", celler[0])):
            runde = {"nr": int(m[1]), "fra": m[2], "til": m[3]}; continue
        id_ = next((m[1] for h in lenker if (m := re.search(r"/kamp/(\d+)", h))), None)
        if not id_ or len(celler) < 4: continue
        hjemme, borte = celler[0], celler[2]
        if not (LAG.match(hjemme) or LAG.match(borte)): continue
        tekst = " ".join(celler)
        k = {"id": id_, "liga": liga, "hjemme": hjemme, "borte": borte, "dato": None, "tid": None,
             "pinner": None, "poeng": None, "strøket": "strøket" in tekst.lower()}
        if len(celler) >= 9:
            ph, pb = tall_i(celler[3]), tall_i(celler[5])
            if ph and pb and int(ph) + int(pb) > 0: k["pinner"] = f"{int(ph)}–{int(pb)}"
            if re.fullmatch(r"\d+,\d", celler[6]) and re.fullmatch(r"\d+,\d", celler[8]) and k["pinner"]: k["poeng"] = f"{celler[6]}–{celler[8]}"
        if m := re.search(r"(\d{4}-\d\d-\d\d)", tekst): k["dato"] = m[1]
        elif m := re.search(r"(\d\d)\.(\d\d)\.(\d{4})", tekst): k["dato"] = f"{m[3]}-{m[2]}-{m[1]}"
        if m := re.search(r"\b(\d\d):(\d\d)\b", tekst): k["tid"] = f"{m[1]}:{m[2]}"
        if runde: k["runde"] = runde["nr"]; k["runde_fra"] = runde["fra"]; k["runde_til"] = runde["til"]
        ut.append(k)
    return ut

def tolk_ligatabell(html):
    """Tabellen med Pl., Lag, Pinner ... og poeng. Hopper over plassholdere («Lag 1», «Lag 2»)."""
    ut, hode = [], None
    for celler, _ in tabeller_i(html):
        if "Pl." in celler and "Lag" in celler:
            if ut: break
            hode = celler; continue
        if hode and len(celler) == len(hode) and celler[0].isdigit():
            r = dict(zip(hode, celler))
            if re.fullmatch(r"Lag \d+", r["Lag"]): continue
            ut.append({"pl": r["Pl."], "lag": r["Lag"], "k": r.get("K", ""), "snitt": r.get("Snitt", ""),
                       "banep": r.get("Banepoeng") or r.get("Banep.") or "", "kampp": r.get("Kamppoeng") or r.get("Kampp.") or r.get("Poeng", "")})
        elif hode and ut: break
    return ut

# ---------- Automatisk nyhet etter hver ligarunde ----------
AUTO_FRA = "2026-12-07"   # tidligere runder er skrevet for hånd
def tolk_kamp(html):
    """Spillerne på en kampside: to tabeller (hjemmelag først). En rad er [id] navn serie1..serieN sum, der summen stemmer."""
    html = re.sub(r"<!--.*?-->|<script.*?</script>", "", html, flags=re.S)
    ut = {"hjemme": [], "borte": [], "dato": None, "tid": None}
    if m := re.search(r"Tidspunkt.{0,200}?(\d{4}-\d\d-\d\d).{0,30}?(\d\d:\d\d)", html, re.S): ut["dato"], ut["tid"] = m[1], m[2]
    lag = []
    for tabell in re.findall(r"<table.*?</table>", html, re.S):
        spillere = []
        for rad in re.findall(r"<tr.*?</tr>", tabell, re.S):
            c = [" ".join(unescape(re.sub(r"<[^>]+>", " ", x)).replace("\xa0", " ").split()) for x in re.findall(r"<t[dh][^>]*>.*?</t[dh]>", rad, re.S)]
            n = len(c)
            if n < 4 or not c[-1].isdigit(): continue
            for k in range(min(8, n - 2), 1, -1):
                spill = c[n - 1 - k:n - 1]
                if not all(re.fullmatch(r"\d{1,3}", x) and int(x) <= 300 for x in spill) or sum(map(int, spill)) != int(c[-1]): continue
                navn = c[n - 2 - k]
                if not navn or navn.isdigit() or navn.lower().startswith("tot"): continue
                spillere.append({"navn": navn, "spill": list(map(int, spill)), "sum": int(c[-1])}); break
        if len(spillere) >= 3: lag.append(spillere)
    ut["hjemme"], ut["borte"] = (lag + [[], []])[:2]
    return ut

def _poeng(k):
    a, b = (float(x.replace(",", ".")) for x in k["poeng"].split("–"))
    return (a, b) if LAG.match(k["hjemme"]) else (b, a)

def lag_autonyheter(kamper, tabeller, hent_side=None):
    """En nyhet per liga og runde der alle Solør-kampene er spilt. hent_side(kamp) gir kampsiden (eller None)."""
    ut = []
    grupper = {}
    for k in kamper:
        if k.get("runde"): grupper.setdefault((k["liga"], k["runde"]), []).append(k)
    ferdige = [(l, r, ks) for (l, r), ks in grupper.items() if all(k["poeng"] for k in ks if not k["strøket"]) and any(k["poeng"] for k in ks)]
    siste = {}
    for l, r, ks in sorted(ferdige, key=lambda x: x[1]): siste.setdefault(l, []).append((l, r, ks))
    for l, lst in siste.items():
        for l, r, ks in lst[-2:]:
            spilt = [k for k in ks if k["poeng"]]
            sider, beste_serie, avsnitt, seiere, datoer = [], None, [], 0, []
            for k in spilt:
                mine, deres = _poeng(k)
                seiere += mine > deres
                hjem = bool(LAG.match(k["hjemme"])); mot = k["borte"] if hjem else k["hjemme"]
                p, b = (int(x) for x in k["pinner"].split("–")); pm, pd = (p, b) if hjem else (b, p)
                res = "Seier" if mine > deres else "Tap" if mine < deres else "Uavgjort"
                fm = lambda x: f"{x:g}".replace(".", ",")
                tekst = f"{res} {fm(mine)}–{fm(deres)} poeng mot {mot} ({'hjemme' if hjem else 'borte'}). Solør felte {pm} pinner mot {pd}."
                side = None
                try: side = hent_side(k) if hent_side else None
                except Exception as feil: print(f"ADVARSEL: kampside {k['id']}: {feil}")
                if side:
                    if side["dato"]: datoer.append(side["dato"])
                    lagets = side["hjemme" if hjem else "borte"]
                    if lagets:
                        b1 = max(lagets, key=lambda x: x["sum"]); tekst += f" Beste spiller var {b1['navn']} med {b1['sum']} over {len(b1['spill'])} serier."
                        h = max(((x["navn"], g) for x in lagets for g in x["spill"]), key=lambda t: t[1])
                        if not beste_serie or h[1] > beste_serie[1]: beste_serie = h
                avsnitt.append(tekst); sider.append((k, mine, deres, mot, res, pm, pd))
            dato = max(datoer or [k["dato"] for k in spilt if k["dato"]] or [dt.date.today().isoformat()])
            if dato < AUTO_FRA: continue
            n = len(spilt)
            tittel = f"{l} runde {r}: {seiere} {'seier' if seiere == 1 else 'seiere'} på {n} {'kamp' if n == 1 else 'kamper'}"
            ingress = f"Solør BK spilte {n} {'kamp' if n == 1 else 'kamper'} i runde {r} i {l} og vant {seiere}."
            if beste_serie: ingress += f" Høyeste serie sto {beste_serie[0]} for med {beste_serie[1]}."
            ekstra = []
            if t := next((x for x in tabeller.get(l, []) if LAG.match(x["lag"])), None):
                ekstra.append(f"Etter runden ligger Solør på {t['pl']}. plass av {len(tabeller[l])} lag.")
            if kommende := sorted((k for k in kamper if k["liga"] == l and not k["poeng"] and not k["strøket"] and k.get("runde", 0) > r), key=lambda k: k["runde"]):
                nk = kommende[0]; hjem = bool(LAG.match(nk["hjemme"]))
                ekstra.append(f"Neste kamp: {'hjemme' if hjem else 'borte'} mot {nk['borte'] if hjem else nk['hjemme']}" + (f" {nk['dato']}." if nk["dato"] else "."))
            ut.append({"id": f"auto-{re.sub(r'[^a-z0-9]+', '-', l.lower()).strip('-')}-runde-{r}", "dato": dato, "tittel": tittel, "tekst": [ingress] + avsnitt + ekstra +
                       ["Nyheten er laget automatisk fra resultatene hos Norges Bowlingforbund."],
                       "kamper": [{"mot": m_, "res": res_, "solor": pm_, "mot_pinner": pd_, "hjemme": bool(LAG.match(k_["hjemme"])), "poeng": "–".join(f"{x:g}".replace(".", ",") for x in _poeng(k_))} for k_, _, _, m_, res_, pm_, pd_ in sider],
                       "liga": l, "runde": r})
    return ut

def hent_autonyheter(kamper, tabeller):
    def side(k):
        return tolk_kamp(hent(f"https://data2.bowling.no/liga/sesong/{SESONG}/{AVDELING[next(i for i, n in LIGAER.items() if n == k['liga'])]}/{next(i for i, n in LIGAER.items() if n == k['liga'])}/kamp/{k['id']}"))
    lagre("site/autonyheter.json", {"nyheter": lag_autonyheter(kamper, tabeller, side)})


def kamp_url(k):
    liga = next(i for i, n in LIGAER.items() if n == k["liga"])
    return f"https://data2.bowling.no/liga/sesong/{SESONG}/{AVDELING[liga]}/{liga}/kamp/{k['id']}"

def hent_kampdetaljer(kamper):
    """Spillerne og seriene i hver ferdigspilt Solør-kamp (offentlige resultater fra data2) til site/kampdetaljer.json.
    Kamper som alt er hentet hentes ikke på nytt."""
    try:
        with open("site/kampdetaljer.json", encoding="utf-8") as f: ut = json.load(f).get("kamper", {})
    except (OSError, ValueError): ut = {}
    nye = 0
    for k in kamper:
        if not k.get("pinner") or k["id"] in ut: continue
        try: s = tolk_kamp(hent(kamp_url(k)))
        except Exception as feil: print(f"ADVARSEL: kunne ikke hente kampsiden {k['id']}: {feil}"); continue
        if s["hjemme"] and s["borte"]: ut[k["id"]] = {"dato": s["dato"], "tid": s["tid"], "hjemme": s["hjemme"], "borte": s["borte"]}; nye += 1
    lagre("site/kampdetaljer.json", {"kamper": ut})
    print(f"Kampdetaljer: {nye} nye, {len(ut)} totalt")

def hent_json(url):
    """Google-tjenesten svarer via en videresending; urllib følger den."""
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))

def hent_adminnyheter():
    """Publiserte saker fra Google-tjenesten -> site/nyheter_admin.json og site/bilder/ny-<id>.jpg. Ved feil beholdes forrige fil."""
    import base64
    if not SKJEMA_URL: return
    svar = hent_json(SKJEMA_URL + "?del=nyheter")
    if not svar.get("ok"): raise RuntimeError("Google-tjenesten svarte ikke ok")
    ut = []
    for n in svar["nyheter"]:
        n = {k: n.get(k, "") for k in ("id", "tittel", "ingress", "tekst", "kategori", "skribent", "storrelse", "dato", "bildetekst", "bilde")}
        if not re.fullmatch(r"n\d{6,16}", str(n["id"])): continue
        fil = f"ny-{n['id']}.jpg"
        if n["bilde"]:
            try:
                b = hent_json(SKJEMA_URL + "?del=nyhetsbilde&id=" + n["id"]).get("bilde", "")
                if b.startswith("data:image/jpeg;base64,"):
                    with open("site/bilder/" + fil, "wb") as f: f.write(base64.b64decode(b.split(",", 1)[1]))
                elif not os.path.exists("site/bilder/" + fil): n["bilde"] = ""
            except Exception as feil:
                print(f"ADVARSEL: kunne ikke hente bildet til {n['id']}: {feil}")
                if not os.path.exists("site/bilder/" + fil): n["bilde"] = ""
        n["bilde"] = fil if n["bilde"] else ""
        ut.append(n)
    for f in os.listdir("site/bilder"):    # slettede og avpubliserte saker mister bildet
        if f.startswith("ny-") and f.endswith(".jpg") and f not in {n["bilde"] for n in ut}: os.remove("site/bilder/" + f)
    lagre("site/nyheter_admin.json", {"nyheter": ut})
    print(f"Nyheter fra nettsiden: {len(ut)} publiserte")

def main():
    try:
        with open("site/kamper.json", encoding="utf-8") as f: gamle = {k["id"]: k for k in json.load(f)["kamper"]}
    except (OSError, ValueError, KeyError): gamle = {}
    try:
        with open("site/tabeller.json", encoding="utf-8") as f: gamle_tabeller = json.load(f)["tabeller"]
    except (OSError, ValueError, KeyError): gamle_tabeller = {}
    alle, tabeller, mangler = [], {}, []
    for liga_id, navn in LIGAER.items():
        url = SIDE.format(sesong=SESONG, avd=AVDELING[liga_id], id=liga_id)
        try:
            forside = hent(url)
            runder = tolk_runder(forside)
            kamper = []
            for rid in runder:
                sidehtml = hent(f"{url}?runde={rid}")
                funnet = tolk_runde(sidehtml, navn)
                kamper += funnet
                if not funnet and rid in ("21160", "21215"):
                    for ce, le in tabeller_i(sidehtml)[:40]: print("   RAD", ce, [h for h in le][:3])
                    print("   TEKST", re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", sidehtml))[:1500])
                print(f"  {navn}: runde-id {rid}: {len(funnet)} Solør-kamper, runder {sorted({k.get('runde') for k in funnet})}, lag på siden: {sorted({c for ce, _ in tabeller_i(sidehtml) if len(ce) >= 4 for c in (ce[0], ce[2]) if 'Sol' in c})}")
        except Exception as feil:
            print(f"ADVARSEL: kunne ikke hente {navn} ({url}): {feil}"); mangler.append(navn); continue
        for k in kamper:                         # dato og tid beholdes fra forrige fil når siden ikke har dem
            g = gamle.get(k["id"])
            if g and not k["dato"]: k["dato"], k["tid"] = g.get("dato"), g.get("tid")
            k.pop("runde_fra", None); k.pop("runde_til", None)
        print(f"{navn}: {len(kamper)} Solør-kamper i {len(runder)} runder ({url})")
        if not kamper:
            print(f"ADVARSEL: fant ingen Solør-kamper for {navn}. Beholder gammel fil."); mangler.append(navn); continue
        alle += kamper
        if tabell := tolk_ligatabell(forside): tabeller[navn] = tabell
        else: print(f"ADVARSEL: fant ingen tabell for {navn}")
    if mangler:   # ligaer som feilet beholder forrige kamper og tabell, resten oppdateres
        print("ADVARSEL: disse ligaene ble ikke oppdatert (beholder forrige data): " + ", ".join(mangler))
        for k in gamle.values():
            if k["liga"] in mangler: alle.append(k)
        for n in mangler:
            if n in gamle_tabeller: tabeller[n] = gamle_tabeller[n]
    if alle:
        lagre("site/tabeller.json", {"tabeller": tabeller})
        lagre("site/kamper.json", {"kamper": alle})
        try: hent_autonyheter(alle, tabeller)
        except Exception as feil: print(f"ADVARSEL: kunne ikke lage automatiske nyheter: {feil}")
        try: hent_kampdetaljer(alle)
        except Exception as feil: print(f"ADVARSEL: kunne ikke hente kampdetaljer: {feil}")

    try: hent_adminnyheter()
    except Exception as feil: print(f"ADVARSEL: kunne ikke hente nyheter fra Google (beholder forrige): {feil}")
    try:  # tilleggsinfo: skal ikke stoppe resten av oppdateringen
        antall = tolk_pameldte(hent(PAMELDTE_URL))
        if antall["spillere"]: lagre("site/turnering.json", antall)
        else: print("ADVARSEL: fant ingen påmeldte fra Solør")
    except Exception as feil:
        print(f"ADVARSEL: kunne ikke hente påmeldte: {feil}")
    g = {}
    try:   # plakat, oljeprofil og live-resultater for turneringer som er lagt inn i admin
        g = hent_json(SKJEMA_URL) if SKJEMA_URL else {}
        if g.get("ok"):
            for funksjon in (hent_turneringsfiler, hent_turneringsresultater):
                try: funksjon(g.get("turneringer", []))
                except Exception as feil: print(f"ADVARSEL: {funksjon.__name__}: {feil}")
    except Exception as feil:
        print(f"ADVARSEL: kunne ikke hente turneringene fra Google: {feil}")
    try:
        hent_resultater()
    except Exception as feil:
        print(f"ADVARSEL: kunne ikke hente resultater: {feil}")
    try:
        hent_terminliste()
    except Exception as feil:
        print(f"ADVARSEL: kunne ikke hente terminlisten: {feil}")
    try:
        hent_klubbdata()
    except Exception as feil:
        print(f"ADVARSEL: kunne ikke hente klubbdata: {feil}")
    try:
        lag_ics(g.get("turneringer") if isinstance(g, dict) and g.get("ok") else None)
    except Exception as feil:
        print(f"ADVARSEL: kunne ikke lage kalenderfilen: {feil}")

if __name__ == "__main__": main()
