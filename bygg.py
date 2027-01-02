#!/usr/bin/env python3
"""Lager nettsidene i site/ fra innhold/, nyheter/*.txt og JSON-filene.
Nyheter: nyheter/ÅÅÅÅ-MM-DD-navn.txt. Første linje er tittel, tom linje mellom avsnitt.
Filer i nyheter/utkast/ publiseres ikke."""
import glob, os, sys, json, base64, re, urllib.parse, datetime as dt
import hent_kamper as HK
from html import escape as e, unescape

SIDER = [("index","Forside"),("nyheter","Nyheter"),("liga","Liga"),("bildegalleri","Bildegalleri"),("turneringer","Turneringer"),("arkiv","Arkiv"),("bli-med","Bli med"),("ny-i-klubben","Ny i klubben"),("ungdom","Ungdomsidrett"),("ungdomsprogram","Ungdomsprogrammet"),("spill","Bowlingspill"),("prov-trening","Prøv en gratis ungdomstrening"),("quiz","Hva slags bowler er du?"),("foreldre","For foreldre"),
         ("medlemskap","Medlemskap og priser"),("klubben","Om klubben"),("sponsorer","Sponsorer"),("kontakt","Kontakt"),("trygghet","Trygghet og personvern"),
         ("medlem","Medlemsside"),("admin","Admin")]
# Underpunktene på medlemsside og adminside
MEDLEMSDELER = [("laguttak","Neste runde","Laguttak og meld forfall"),("lagleder","Lagleder og egenandeler","Info til lagledere"),("kalender","Kalender","Turneringer og aktivitet i kretsen"),
                ("tall","Tall og lister","Snittliste, ranking, topplister, merker og din profil"),("kontakter","Kontaktliste","Telefon og e-post til medlemmene"),("varsler","Varsler på e-post","Laguttak, meldinger og turneringer"),("manedskort","Månedskort","Betal med Vipps"),
                ("skjema","Skjema","Kjøregodtgjørelse, utlegg og andre skjema"),("dokumenter","Dokumenter","Filer fra styret")]
STYREDELER = [("nyheter","Skriv nyheter","Artikler med bilde og kategori"),("melding","Melding fra styret","Skriv til medlemmene på oversikten"),("manedskort","Månedskort","Hvem har kort, og når går det ut"),("lisens","Lisens","Betalt og ikke betalt til NBF"),("profilkoder","Personlige koder","Nullstill glemt kode"),("medlemsliste","Medlemsliste","Alle medlemmer med lisens, kort, kode og kontaktinfo"),("ungprogram","Ungdomsprogram","Klubbgrupper, koder og utfordringer"),("importer","Importer medlemmer","Last opp liste fra klubbadmin"),("kontaktinfo","Kontaktinfo","Telefon og e-post for medlemmer"),("varselliste","Varselliste","Hvem som får e-post fra klubben"),
              ("klubbinfo","Klubbinfo og styre","Kontakt og styresammensetning"),("priser","Kontingent og priser","Kontingent og treningspriser"),
              ("ungdom","Ungdom","Tider, sted og pris"),("turneringer","Turneringer","Legg til og rediger"),("rapporter","Turneringsrapporter","Hent serier fra resultater"),
              ("sponsorer","Sponsorer","Logoer og lenker"),("trafikk","Nettstedstall","Besøk, populære sider og hva som trykkes på"),("dokumenter","Dokumenter","Last opp og del")]
# Hovedkategorier (alfabetisk, og alfabetisk innenfor hver): (nøkkel, tittel, forklaring, [deler])
MEDLEMSKAT = [("kamp","Kamper og laguttak","Neste runde, forfall og kalender",["kalender","lagleder","laguttak"]),
              ("meg","Min side","Kontaktliste, varsler og dokumenter",["dokumenter","kontakter","varsler"]),
              ("penger","Skjema og månedskort","Kjøregodtgjørelse, utlegg og månedskort",["manedskort","skjema"]),
              ("stat","Tall og lister","Snitt, ranking, topplister, merker og din profil",["tall"])]
STYREKAT = [("klubb","Klubben og nettsiden","Kontakt, priser, ungdom og sponsorer",["klubbinfo","priser","sponsorer","trafikk","ungdom","ungprogram"]),
            ("medlemmer","Medlemmer","Lisens, månedskort, varselliste, koder og dokumenter",["dokumenter","importer","kontaktinfo","lisens","manedskort","medlemsliste","profilkoder","varselliste"]),
            ("nytt","Nyheter og meldinger","Skriv til nettsiden og medlemmene",["melding","nyheter"]),
            ("turnering","Turneringer","Turneringer og rapporter",["rapporter","turneringer"])]
def kategori_fliser(kat, deler, prefiks):
    """Flisene på oversikten: én per hovedkategori."""
    return fliser([((f"{prefiks}/{liste[0]}" if len(liste) == 1 else f"{prefiks}/k-{k}"), t, f) for k,t,f,liste in kat])
def kategori_sider(kat, deler, prefiks):
    """En side per hovedkategori med flisene for delene, sortert alfabetisk på tittel."""
    d = {i: (t, f) for i,t,f in deler}
    ut = ""
    for k,t,f,liste in kat:
        if len(liste) == 1: continue
        valg = sorted(((f"{prefiks}/{i}", d[i][0], d[i][1]) for i in liste), key=lambda x: x[1].lower().replace("å","zz").replace("ø","zy").replace("æ","zx"))
        ut += del_(f"k-{k}", fliser(valg))
    return ut
# Menyen: (nøkkel, tekst) er en lenke, (tekst, [..]) er en gruppe. "side/del" peker på en del av en side.
MENY = [("index","Forside"),("nyheter","Nyheter"),("liga","Liga"),("turneringer","Turneringer"),
        ("Bli med",[("bli-med","Oversikt"),("ny-i-klubben","Ny i klubben"),("quiz","Bowler-quiz"),("medlemskap","Medlemskap og priser")]),
        ("Ungdom",[("ungdom","Ungdomsidrett"),("prov-trening","Prøv en gratis trening"),("foreldre","For foreldre"),("ungdomsprogram","Ungdomsprogrammet"),("spill","Bowlingspill")]),
        ("Klubben",[("klubben","Om klubben"),("bildegalleri","Bildegalleri"),("sponsorer","Sponsorer"),("kontakt","Kontakt"),("trygghet","Trygghet og personvern")]),
        ("Medlem",[("medlem","Oversikt")]+[("medlem/"+(l[0] if len(l) == 1 else "k-"+k),t) for k,t,_,l in MEDLEMSKAT])]
FORELDER = {"nyheter":"index","liga":"index","bildegalleri":"klubben","turneringer":"index","arkiv":"turneringer","bli-med":"index","ny-i-klubben":"bli-med","ungdom":"index","ungdomsprogram":"ungdom","spill":"ungdom","prov-trening":"ungdom","quiz":"bli-med","foreldre":"ungdom","medlemskap":"bli-med",
            "klubben":"index","sponsorer":"klubben","kontakt":"klubben","trygghet":"klubben","medlem":"index","admin":"index"}
# Versjon av Statistikk og Merker (BETA). Øk med 0.1 for hver endring på de to sidene, og noter det i LESMEG.txt.
STAT_VERSJON = "1.7"
# Kort forklaring som vises under BETA-navnet. Oppdater «nytt» for hver versjon, og «hva» hvis sidene får ny funksjon.
STAT_NYTT = [   # store endringer som egne punkter, småting samles i siste linje (som i vanlige oppdateringsnotater)
    "Topplistene kan vises for denne sesongen eller alle sesonger",
    "Nye lister: Beste kamp og Beste turnering (høyest snitt)",
    "Maratonbowleren og Pinnebanken teller nå alle turneringer",
    "Små justeringer og rettelser",
]
STAT_HVA = ("Her ser du tall og merker for medlemmene i klubben. Tallene bygger på resultater som allerede er offentlige på bowling.no, og oppdateres automatisk hver natt.")
def drift_melding():
    """Melding fra nettsidens drift (ikke fra styret). Vises til og med runde 6, så forsvinner den av seg selv."""
    import datetime
    if datetime.datetime.utcnow() >= datetime.datetime(2027, 1, 12, 0, 0): return ""
    return ('<div class="driftmelding" role="note"><strong>Melding fra nettsidens drift</strong>'
            '<p>Vi tester nå det nye systemet for laguttak, både <a href="medlem.html#laguttak">å melde forfall</a> og at uttaket publiseres på medlemssiden. Første ordentlige test er runde 6 den 9. januar.</p>'
            '<ul><li>Du som blir <strong>tatt ut</strong>, får en e-post om det. Øvrige får ikke e-post.</li>'
            '<li>Se laguttaket under <a href="medlem.html#laguttak">Neste runde</a> her på medlemssiden. Der finner du også kampene du kan bli tatt ut til.</li>'
            '<li>Kan du ikke spille, melder du fra nederst på samme side. Skulle noe virke rart, si fra til <a href="kontakt.html">oss</a>.</li></ul></div>')

def stat_varsel():
    return ('<div class="testvarsel" role="note"><strong>⚠ BETA ' + STAT_VERSJON + '</strong>'
            '<p>' + STAT_HVA + ' Siden er under utvikling, og tallene kan være ufullstendige eller forsinket. Sier du fra om noe ser feil ut, rettes det.</p>'
            '<div class="liten"><b>Nytt i ' + STAT_VERSJON + ':</b><ul>' + ''.join(f'<li>{x}</li>' for x in STAT_NYTT) + '</ul></div></div>')
MND = "januar februar mars april mai juni juli august september oktober november desember".split()
import zlib
les = lambda f: open(f, encoding="utf-8").read()

# Kategorifarger på nyhetssiden. Nye kategorier får en fast farge fra reservelisten.
KATALIAS = {"ligarunde": "Liga", "eliteserien": "Liga"}   # felles kategori for ligasaker
KATFARGER = {"klubbnytt": "#0a678f", "resultater": "#1f7a4d", "liga": "#b3202e", "turnering": "#d9730d", "ungdom": "#7b3fb0",
             "5'er cup": "#c2185b", "veteran": "#7a6420", "møter": "#3c4a57", "solør open": "#0b7285", "sosialt": "#a8431f"}
RESERVE = ["#2f6f9f", "#8a3b8f", "#9a5b13", "#3b7a57", "#a13d63", "#4a5fb0"]
def katfarge(k):
    return KATFARGER.get(k.lower()) or RESERVE[zlib.crc32(k.lower().encode()) % len(RESERVE)]
def slugg(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower().replace("æ", "ae").replace("ø", "o").replace("å", "a")).strip("-") or "sak"

def sak_html(s, kort=False):
    """En sak som avisoppslag. Tittel og bilde er lenker: på forsiden til saken på nyhetssiden, der de åpner saken."""
    st = "front" if kort else s["storrelse"]
    første = s["blokker"][0] if s["blokker"] and s["blokker"][0].startswith("<p") else ""
    rest = s["blokker"][1:] if første else s["blokker"]
    lenket = True
    href = f'nyheter.html#sak-{s["slug"]}'
    def lenke(inn, kl, skjul=""): return f'<a class="{kl}" href="{href}"{skjul}>{inn}</a>' if lenket else inn
    bilde = f'<div class="sbilde">{lenke(s["bilde"], "bildelenke", " tabindex=\"-1\" aria-hidden=\"true\"")}</div>' if s["bilde"] else ""
    bunn = f'<div class="rest" hidden>{"".join(rest)}<p class="tilbake"><a href="nyheter.html">← Alle nyheter</a></p></div>' if not kort else ""
    del_ = "" if kort or s["utkast"] else f'<p class="del"><button type="button" class="delknapp" data-slug="{s["slug"]}">Del på Facebook</button> <button type="button" class="kopierlenke" data-slug="{s["slug"]}">Kopier lenke</button></p>'
    flis = s.get("flis")
    return (f'<article class="sak s-{st}{" lenket" if lenket else ""}{" farget" if flis else ""}"{"" if kort else f' id="sak-{s["slug"]}"'} data-kat="{e(s["kat"])}" style="--kat:{s["farge"]}{f";--flis:{flis[0]};--flisfg:{flis[1]}" if flis else ""}">{bilde}'
            f'<div class="stekst"><p class="tilbake"><a href="nyheter.html">← Alle nyheter</a></p><p class="kattopp"><span class="kat">{e(s["kat"])}</span><span class="when">{s["merke"]}{s["dato"]}{s["av"]}</span></p>'
            f'<h3>{lenke(e(s["tittel"]), "tittel")}</h3>{første}{bunn}{del_}</div></article>')

def katfilter(saker):
    kat = list(dict.fromkeys((x[3]["kat"], x[3]["farge"]) for x in saker))
    if len(kat) < 2: return ""
    return ('<div class="katfilter" role="group" aria-label="Vis saker fra kategori"><button type="button" aria-pressed="true" data-kat="">Alle</button>'
            + "".join(f'<button type="button" aria-pressed="false" data-kat="{e(k)}" style="--kat:{f}">{e(k)}</button>' for k, f in kat) + "</div>")

NYHETERJS = r"""(()=>{const avis=document.querySelector('.avis');if(!avis)return;
const seksjon=avis.closest('section'),sakene=[...avis.querySelectorAll('.sak')],filter=document.querySelector('.katfilter');
let kat='',forslag=null,sist=null;
const delUrl=sl=>new URL('sak/'+sl+'.html',location.href).href;
const lister=()=>sakene.forEach(a=>{a.hidden=!!kat&&a.dataset.kat!==kat;a.classList.remove('åpen');const r=a.querySelector('.rest');if(r)r.hidden=true});
const lagForslag=a=>{const i=sakene.indexOf(a),ant=sakene.length,kø=[];
 for(let k=1;k<ant&&kø.length<3;k++){const x=sakene[(i+k)%ant];if(x!==a)kø.push(x)}
 if(!kø.length)return null;
 const d=document.createElement('section');d.className='forslag';
 d.innerHTML='<h3>Flere saker</h3><div class="forslagliste"></div>';
 kø.forEach(x=>{const l=document.createElement('a'),im=x.querySelector('.sbilde img'),t=x.querySelector('h3');
  l.href='#'+x.id;l.className='forslagkort';l.style.setProperty('--kat',x.style.getPropertyValue('--kat'));
  l.innerHTML=(im?'<img src="'+im.getAttribute('src')+'" alt="">':'')+'<span class="kat"></span><strong></strong>';
  l.querySelector('.kat').textContent=x.dataset.kat;l.querySelector('strong').textContent=t.textContent;d.lastChild.appendChild(l)});
 return d};
const vis=()=>{const m=location.hash.match(/(sak-[\w-]+)$/),a=m&&document.getElementById(m[1]);
 if(forslag){forslag.remove();forslag=null}
 if(a&&avis.contains(a)){seksjon.classList.add('enkeltsak');sist=a;
  sakene.forEach(x=>{x.hidden=x!==a;x.classList.toggle('åpen',x===a);const r=x.querySelector('.rest');if(r)r.hidden=x!==a});
  forslag=lagForslag(a);if(forslag)avis.after(forslag);
  document.title=a.querySelector('h3').textContent+' | Solør Bowlingklubb';scrollTo(0,0)}
 else{seksjon.classList.remove('enkeltsak');lister();document.title='Nyheter | Solør Bowlingklubb';if(sist){sist.scrollIntoView();sist=null}}};
seksjon.addEventListener('click',ev=>{
 const dk=ev.target.closest('.delknapp'),kl=ev.target.closest('.kopierlenke');
 if(dk){window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(delUrl(dk.dataset.slug)),'_blank','noopener,width=640,height=560');return}
 if(kl){const u=delUrl(kl.dataset.slug),ok=()=>{kl.textContent='Lenke kopiert'};(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(ok,()=>{prompt('Kopier lenken:',u)});return}
 if(ev.target.closest('.tilbake a')){ev.preventDefault();location.hash=''}});
if(filter)filter.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 filter.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));kat=b.dataset.kat||'';lister()});
addEventListener('hashchange',vis);vis();})();"""

LENKEMAAL = r"(?:[a-z0-9\-]+\.html(?:#[\w\-]+)?|https://[^)\s\"<]+|mailto:[\w.+\-]+@[\w.\-]+)"
def inline(a):
    """Tekstformat i nyheter: **fet**, *kursiv*, __understrek__, {stor}..{/stor}, {liten}..{/liten} og [tekst](side.html eller https://..){ny} for ny fane."""
    t = e(a); lenker = []
    def ta(m):
        ny = m[3] is not None
        attr = ' target="_blank" rel="noopener"' if ny else ""
        lenker.append(f'<a href="{m[2]}"{attr}>{m[1]}</a>'); return f"\x00{len(lenker)-1}\x00"
    t = re.sub(r"\[([^\]]+)\]\((" + LENKEMAAL + r")\)(\{ny\})?", ta, t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])", r"<em>\1</em>", t)
    t = re.sub(r"__(.+?)__", r"<u>\1</u>", t)
    t = re.sub(r"\{stor\}(.+?)\{/stor\}", r'<span class="t-stor">\1</span>', t)
    t = re.sub(r"\{liten\}(.+?)\{/liten\}", r'<span class="t-liten">\1</span>', t)
    return re.sub(r"\x00(\d+)\x00", lambda m: lenker[int(m[1])], t)
def blokk(a):
    if m := re.fullmatch(r"!\[([^\]]*)\]\(([\w.-]+\.(?:jpg|jpeg|png|webp))\)", a.strip()):
        return f'<figure class="saksfigur"><img src="bilder/{m[2]}" alt="{e(m[1])}" loading="lazy"><figcaption>{e(m[1])}</figcaption></figure>'
    if a.startswith("### "): return f"<h4>{inline(a[4:])}</h4>"
    if a.startswith("## "): return f'<h3 class="mellom">{inline(a[3:])}</h3>'
    linjer = a.split("\n")
    if all(l.startswith("- ") for l in linjer): return "<ul>" + "".join(f"<li>{inline(l[2:])}</li>" for l in linjer) + "</ul>"
    return "<p>" + inline(a).replace("\n", "<br>") + "</p>"

FLISFARGER = {"gull": "#e0ac28", "rød": "#c8102e", "gul": "#ffd100", "oransje": "#e4570f", "grønn": "#1f7a4d", "blå": "#0a678f", "svart": "#111418", "lilla": "#6b2fa0", "rosa": "#d6336c"}
def flisfarge(v):
    """Valgfri bakgrunnsfarge på selve nyhetsflisa (ikke på den åpnede saken). Navn fra FLISFARGER eller #rrggbb. Gir (bakgrunn, tekst) eller None."""
    v = str(v or "").strip().lower()
    bg = FLISFARGER.get(v) or (v if re.fullmatch(r"#[0-9a-f]{6}", v) else None)
    if not bg: return None
    r, g, bl = (int(bg[i:i+2], 16) for i in (1, 3, 5))
    return bg, ("#111418" if 0.299*r + 0.587*g + 0.114*bl > 150 else "#ffffff")

def tidnorm(t):
    m = re.match(r"\s*(\d{1,2})[.:](\d{2})\s*$", str(t or ""))
    return f"{int(m[1]):02d}:{m[2]}" if m and int(m[1]) < 24 and int(m[2]) < 60 else ""
def tidstekst(t):
    n = tidnorm(t)
    return f" kl. {n.replace(':', '.')}" if n else ""

def adminnyheter():
    """Saker skrevet under Admin, Skriv nyheter. hent_kamper.py henter dem fra Google-tjenesten til site/nyheter_admin.json."""
    try: liste = json.loads(les("site/nyheter_admin.json"))["nyheter"]
    except (OSError, ValueError, KeyError): return []
    saker = []
    for n in liste:
        d = dt.date.fromisoformat(n["dato"])
        blokker = [a.strip() for a in n["tekst"].replace("\r", "").split("\n\n") if a.strip()]
        ingress = [f'<p class="ingress">{e(n["ingress"])}</p>'] if n["ingress"] else []
        bilde = f'<img src="bilder/{e(n["bilde"])}" alt="{e(n.get("bildetekst", ""))}">' if n["bilde"] else ""
        st = n["storrelse"] if n["storrelse"] in ("stor", "normal", "liten") else None
        saker.append({"fil": f'{n["dato"]}-{n["id"]}', "utkast": False, "kat": KATALIAS.get(n["kategori"].lower(), n["kategori"]), "farge": katfarge(KATALIAS.get(n["kategori"].lower(), n["kategori"])), "tittel": n["tittel"],
            "slug": slugg(n["tittel"])[:40].strip("-") + "-" + n["id"], "storrelse": st, "dato": f"{d.day}. {MND[d.month-1]} {d.year}" + tidstekst(n.get("tid")), "sort": n["dato"] + "T" + (tidnorm(n.get("tid")) or "00:00") + n["id"], "flis": flisfarge(n.get("farge")),
            "av": f' · {e(n["skribent"])}' if n["skribent"] else "", "merke": "", "bilde": bilde, "blokker": ingress + [blokk(a) for a in blokker]})
    return saker

def nyheter(utkast=False):
    filer = glob.glob("nyheter/*.txt") + (glob.glob("nyheter/utkast/*.txt") if utkast else [])
    saker = []
    for f in sorted(filer, key=os.path.basename, reverse=True):
        tittel, *resten = les(f).strip().split("\n")
        kategori = "Klubbnytt"
        if m := re.match(r"\[(.+?)\]\s*(.+)", tittel): kategori, tittel = m[1], m[2]
        kategori = KATALIAS.get(kategori.lower(), kategori)
        d = dt.date.fromisoformat(os.path.basename(f)[:10])
        meta = {}
        while resten and (m := re.match(r"(Bilde|Av|Tid|Farge|St[øo]rrelse):\s*(.+)", resten[0])): meta[m[1].lower().replace("o", "ø") if m[1].lower().startswith("st") else m[1]] = m[2].strip(); resten.pop(0)
        blokker = [a.strip() for a in "\n".join(resten).split("\n\n") if a.strip()]
        st = meta.get("størrelse", "").lower()
        saker.append({"fil": os.path.basename(f), "utkast": "utkast" in f, "kat": kategori, "farge": katfarge(kategori), "tittel": tittel,
            "slug": slugg(os.path.basename(f)[11:-4]), "storrelse": st if st in ("stor", "normal", "liten") else None,
            "dato": f"{d.day}. {MND[d.month-1]} {d.year}" + tidstekst(meta.get("Tid")), "sort": os.path.basename(f)[:10] + "T" + (tidnorm(meta.get("Tid")) or "00:00") + os.path.basename(f), "flis": flisfarge(meta.get("Farge")), "av": f' · {e(meta["Av"])}' if "Av" in meta else "", "merke": "Utkast · " if "utkast" in f else "",
            "bilde": f'<img src="bilder/{e(meta["Bilde"])}" alt="">' if "Bilde" in meta else "", "blokker": list(map(blokk, blokker))})
    saker += adminnyheter()
    for a in autonyheter():
        avs = [f"<p>{e(t)}</p>" for t in a["tekst"][:-1]] + [f'<p class="when">{e(a["tekst"][-1])}</p>']
        saker.append({"fil": a["dato"] + "-" + a["id"], "utkast": False, "kat": "Resultater", "farge": katfarge("Resultater"), "tittel": a["tittel"], "slug": slugg(a["id"]),
            "storrelse": None, "dato": f"{int(a['dato'][8:])}. {MND[int(a['dato'][5:7])-1]} {a['dato'][:4]}", "sort": a["dato"] + "T00:00" + a["id"], "av": "", "merke": "",
            "bilde": f'<img src="bilder/{a["id"]}.png" alt="Resultatgrafikk for {e(a["tittel"])}">' if a.get("bilde") else "", "blokker": avs})
    saker.sort(key=lambda x: x["sort"], reverse=True)
    # uten valgt størrelse blir nyeste sak toppsak og resten vanlige, med mindre noen har valgt «stor» selv
    if not any(s["storrelse"] == "stor" for s in saker) and saker: saker[0]["storrelse"] = saker[0]["storrelse"] or "stor"
    for s in saker: s["storrelse"] = s["storrelse"] or "normal"
    return [(s["utkast"], sak_html(s), sak_html(s, True), s) for s in saker]

def autonyheter():
    """Nyheter laget av hent_kamper.py etter hver ligarunde (site/autonyheter.json), med resultatgrafikk når Pillow finnes."""
    try: liste = json.loads(les("site/autonyheter.json"))["nyheter"]
    except (OSError, ValueError, KeyError): return []
    for a in liste:
        a["bilde"] = lag_resultatbilde(a)
    return liste

def lag_resultatbilde(a):
    try: from PIL import Image, ImageDraw, ImageFont
    except ImportError: return False
    def skrift(str_):
        for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"):
            if os.path.exists(f): return ImageFont.truetype(f, str_)
        return ImageFont.load_default(str_)
    B, H = 1200, 630
    bg = Image.new("RGB", (B, H), "#111418"); d = ImageDraw.Draw(bg)
    d.rectangle([0, 0, B, 14], fill="#5bc2e7")
    try:
        logo = Image.open("site/bilder/logo.png").convert("RGBA"); logo.thumbnail((260, 90)); bg.paste(logo, (60, 46), logo)
    except OSError: pass
    d.text((B - 60, 70), f"{a['liga']}  ·  runde {a['runde']}".upper(), font=skrift(30), fill="#5bc2e7", anchor="rm")
    d.text((60, 190), a["tittel"].split(": ", 1)[-1], font=skrift(64), fill="#ffffff", anchor="lm")
    y = 270
    for k in a["kamper"][:6]:
        farge = {"Seier": "#5bc2e7", "Uavgjort": "#c9d3db", "Tap": "#ff7a7a"}[k["res"]]
        d.rounded_rectangle([60, y, 1140, y + 62], 10, fill="#1c232b")
        d.rounded_rectangle([60, y, 74, y + 62], 4, fill=farge)
        d.text((100, y + 31), f"Solør  {k['solor']} – {k['mot_pinner']}  {k['mot']}", font=skrift(32), fill="#ffffff", anchor="lm")
        d.text((1110, y + 31), k["res"] + "  " + k["poeng"], font=skrift(30), fill=farge, anchor="rm")
        y += 76
    d.text((60, H - 36), "solorbk.no", font=skrift(26), fill="#8a99a6", anchor="lm")
    os.makedirs("site/bilder", exist_ok=True); bg.save(f"site/bilder/{a['id']}.png", optimize=True)
    return True

# Full adresse trengs for delingsbilde og 404-siden. Sett inn eget domene her når det kobles til.
NETTADRESSE = ""
if not NETTADRESSE and os.environ.get("GITHUB_REPOSITORY"):
    eier, repo = os.environ["GITHUB_REPOSITORY"].split("/")
    NETTADRESSE = f"https://{eier.lower()}.github.io/{repo}/"
BESKRIVELSE = "Bowlingklubb på Flisa. Kamper, tabeller, snitt, ungdomsidrett og turneringer."

# Adressen til Google-tjenesten (slutter på /exec). Tom = skjemaene kan ikke sendes.
SKJEMA_URL = HK.SKJEMA_URL

def skjema_html(kontakt):
    """kontakt=True gir det åpne kontaktskjemaet, ellers medlemsskjemaene."""
    d = json.loads(les("innhold/skjema.json"))
    def felt(sid, n, etikett, type, påkrevd, valg):
        i = f"{sid}-{n}"; a = f'id="{i}" name="{n}"{" required" if påkrevd else ""}'
        if type == "textarea": inn = f'<textarea {a} rows="5" maxlength="3000"></textarea>'
        elif type == "select": inn = f'<select {a}><option value="">Velg</option>' + "".join(f"<option>{e(v)}</option>" for v in valg) + "</select>"
        elif type == "number": inn = f'<input {a} type="number" min="0" step="any" inputmode="decimal">'
        else: inn = f'<input {a} type="{type}" maxlength="200">'
        return f'<label for="{i}">{e(etikett)}{"" if påkrevd else " (valgfritt)"}</label>{inn}'
    ut = []
    for s in d["skjema"]:
        if kontakt == "ung":
            if s["id"] != "ungsoknad": continue
        elif kontakt == "prove":
            if s["id"] != "provetime": continue
        elif (s["id"] in ("kontakt", "ungsoknad", "provetime")) != bool(kontakt) or (kontakt and s["id"] != "kontakt"): continue
        sats = f'<p class="when">Sats: {d["sats"]:.2f} kr per km.</p><p class="sum" aria-live="polite"></p>' if s["id"].startswith("kjoring") else ""
        form = (f'<form data-skjema="{s["id"]}" data-sats="{d["sats"]}"><input type="hidden" name="skjema" value="{s["id"]}"><input type="hidden" name="_t" value=""><div class="hp" aria-hidden="true"><label>Ikke fyll ut dette feltet<input type="text" name="firma_nettside" tabindex="-1" autocomplete="off"></label></div>'
                '<input class="felle" name="nettside" tabindex="-1" autocomplete="off" aria-hidden="true">'
                + "".join(felt(s["id"], *x) for x in s["felt"]) + sats +
                '<button class="btn" type="submit">Send inn</button><p class="status" role="status"></p></form>')
        ut.append((s["id"], s["tittel"], f'<div class="card skjema">{form}</div>'))
    return "".join(f for _,_,f in ut) if kontakt else ut

IKKE_KOBLET = "<p><strong>Ikke koblet til ennå.</strong></p>"

def kodefelt(fid, tekst, auto="off"):
    return (f'<label for="{fid}">{tekst}</label><span class="kodefelt"><input id="{fid}" type="password" autocomplete="{auto}" maxlength="40" required>'
            f'<button type="button" class="se-kode" aria-label="Vis koden" aria-pressed="false" data-for="{fid}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path class="øye" d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle class="øye" cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path class="strek" d="M3 3l18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></span>')

def innlogging(sid, tekst, forbli=False):
    return (f'<form id="{sid}" class="card skjema innlogging"><label for="{sid}-kode">{tekst}</label><span class="kodefelt"><input id="{sid}-kode" name="kode" type="password" autocomplete="current-password" required>'
            f'<button type="button" class="se-kode" aria-label="Vis koden" aria-pressed="false" data-for="{sid}-kode"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path class="øye" d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle class="øye" cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path class="strek" d="M3 3l18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></span>'
            + ('<label class="forbli"><input type="checkbox" name="forbli"> Forbli pålogget på denne enheten i 30 dager</label><p class="when">Bruk dette bare på din egen telefon eller PC.</p>' if forbli else '')
            + '<button class="btn">Logg inn</button><p class="status" role="status"></p></form>')

def fliser(valg):
    """Knapper til underpunktene: [(nøkkel, tittel, forklaring)]."""
    return '<ul class="fliser">' + "".join(f'<li><a href="{adresse(k)}"><strong>{e(t)}</strong>' + (f"<span>{e(f)}</span>" if f else "") + "</a></li>" for k,t,f in valg) + "</ul>"

def adresse(k):
    side_, _, under = k.partition("/")
    return f"{side_}.html" + (f"#{under}" if under else "")

def del_(vis, innhold):
    return f'<div data-vis="{vis}"{" hidden" if vis else ""}>{innhold}</div>'

def stikart():
    """{nøkkel: [navn i stien, nøkkelen over]}"""
    navn = {**dict(SIDER), "medlem": "Medlem"}
    kart = {"index": ["Forside", ""], **{k: [navn[k], f] for k, f in FORELDER.items()}}
    for k,t,_,liste in MEDLEMSKAT:
        enkel = len(liste) == 1
        if not enkel: kart["medlem/k-"+k] = [t, "medlem"]
        for i in liste: kart["medlem/"+i] = [dict((a,b) for a,b,_ in MEDLEMSDELER)[i], "medlem" if enkel else "medlem/k-"+k]
    for k,t,_,liste in STYREKAT:
        kart["admin/k-"+k] = [t, "admin"]
        for i in liste: kart["admin/"+i] = [dict((a,b) for a,b,_ in STYREDELER)[i], "admin/k-"+k]
    for i,t,_ in skjema_html(False): kart["medlem/skjema/"+i] = [t, "medlem/skjema"]
    return kart

def portalsider():
    av = "" if SKJEMA_URL else IKKE_KOBLET
    forfall = ('<p>Kan du ikke spille en runde, melder du fra her. Du trenger ikke oppgi grunn. Gjelder Eliteserien og Solør 2–4, ikke ungdom og veteran.</p>'
      '<form id="forfall-form" class="skjema"><label for="forfall-navn">Navn</label><input id="forfall-navn" name="navn" list="forfall-navnliste" maxlength="80" autocomplete="off" placeholder="Skriv for å søke, eller velg fra lista" required><datalist id="forfall-navnliste"></datalist>'
      '<label for="forfall-runde">Runde</label><select id="forfall-runde" name="runde" required></select><div id="forfall-kamper" aria-live="polite"></div><p class="when" id="forfall-frist"></p>'
      '<button class="btn" value="nei">Jeg kan ikke spille</button> <button class="btn" value="ja">Jeg kan likevel</button><p class="status" role="status"></p></form>')
    skjemaer = skjema_html(False)
    snitt = ('<p class="when" id="snittdato"></p><div class="rull"><table class="snitt topp"><thead><tr><th>Topp 10</th><td>Serier</td><td>Snitt</td></tr></thead><tbody id="topp10"></tbody></table></div>'
             '<details><summary>Vis resten av klubben</summary><table class="snitt"><tbody id="resten"></tbody></table></details>')
    ranking = ('<p class="when" id="rankdato"></p><p>Plassering på landsrankingen til Norges Bowlingforbund. Pilen viser hvor mange plasser spilleren har klatret (▲) eller falt (▼) siden forrige liste.</p>'
               '<div class="rull"><table class="snitt"><thead><tr><th>Spiller</th><td>Plass</td><td>Endring</td><td>Poeng</td></tr></thead><tbody id="rank-liste"></tbody></table></div>')
    statistikk = (stat_varsel() + '<div id="stat-hode" class="mini-rad"></div><div class="faner" id="stat-faner" role="tablist" hidden><button type="button" data-fane="oversikt" aria-selected="true">Oversikt</button><button type="button" data-fane="topp" aria-selected="false">Topplister</button><button type="button" data-fane="spiller" aria-selected="false">Spillere</button></div>'
                  '<div id="stat-innhold" hidden><div data-panel="oversikt" class="to-kol"><div><h3>Visste du at</h3><ul id="stat-visste" class="punkt"></ul></div><div><h3>Siste merker</h3><ul id="stat-siste" class="punkt"></ul></div></div>'
                  '<div data-panel="topp" hidden><div class="grid" id="stat-lister"></div></div>'
                  '<div data-panel="spiller" hidden><label for="stat-spiller">Velg spiller</label><select id="stat-spiller"></select><div id="stat-profil"></div></div></div>'
                  '<p class="when">Tall fra ligakampene til Solør og forbundets snittsider (data2.bowling.no og data.bowling.no). Bare synlig for medlemmer.</p>')
    merker = stat_varsel() + '<div id="merke-liste"></div>'
    kalender = ('<div class="card kal-abo"><h4>Ha kalenderen i telefonen</h4><p>Solørs kamper, turneringer og ungdomstrening, som oppdaterer seg selv. Legg den inn én gang, så får du påminnelse fra telefonen din.</p>'
                '<p><a class="btn" id="kal-abo-webcal" href="solor-bk.ics">Legg til i kalenderen</a> <a class="btn alt" id="kal-abo-google" href="https://calendar.google.com/calendar/r?cid=" target="_blank" rel="noopener">Google Kalender</a></p>'
                '<p class="when">Eller lim inn adressen i kalenderappen: <input id="kal-abo-url" readonly aria-label="Kalenderadresse" value="solor-bk.ics"> <button type="button" class="btn alt" id="kal-abo-kopi">Kopier</button></p></div>'
                '<p class="when" id="kal-oppdatert"></p><fieldset class="kal-filter"><legend>Vis aktivitet for</legend><div id="kal-filter"></div></fieldset>'
                '<p><label><input type="checkbox" id="kal-gamle"> Vis avsluttede</label></p><div id="kal-liste"></div>')
    kontakter = ('<p>Her finner du telefonnummer og e-post til medlemmer som har lagt dem inn. Du må ha laget en personlig kode (under Min profil) for å se dem. Bruk opplysningene bare til klubbens formål.</p>'
                 '<form id="kl-lås" class="card skjema"><label for="kl-navn">Hvem er du?</label><select id="kl-navn"><option value="">Velg navnet ditt</option></select>' + kodefelt("kl-kode", "Din personlige kode", "current-password") +
                 '<button class="btn">Vis kontaktlisten</button><p class="status" role="status"></p><p class="when">Har du ikke laget en personlig kode ennå? Gjør det under Min profil.</p></form>'
                 '<div id="kl-innhold" hidden><label for="kl-sok">Søk</label><input id="kl-sok" type="search" placeholder="Navn, telefon eller e-post" autocomplete="off"><div class="rull"><table class="snitt kontakt"><tbody id="kl-liste"></tbody></table></div><p id="kl-tom" class="when"></p></div>')
    varsler = ('<p>Få en e-post når du er tatt ut til en runde, når styret skriver en melding, eller når en ny turnering er lagt inn. Meldinger fra styret og klubben kan ikke velges bort. Er du tatt ut, står det i e-posten hvilket lag og hvilken kamp. Er du ikke tatt ut, får du ingen e-post om laguttaket, men du ser hele laguttaket når du logger inn her.</p>'
               '<form id="varsel-form" class="skjema"><label for="varsel-navn">Navn</label><input id="varsel-navn" name="navn" list="varsel-navnliste" maxlength="80" autocomplete="off" placeholder="Skriv for å søke, eller velg fra lista"><datalist id="varsel-navnliste"></datalist><p class="when">Velg navnet ditt fra lista, så får du beskjed når du er tatt ut. Lagleder får se hele laget.</p>'
               '<label for="varsel-epost">E-post</label><input id="varsel-epost" name="epost" type="email" maxlength="120" autocomplete="email" required>'
               '<fieldset class="avhuk"><legend>Jeg vil ha e-post om</legend><label><input type="checkbox" name="uttak" checked> Laguttak</label> <label><input type="checkbox" name="turneringer"> Nye turneringer</label></fieldset><p class="when">Meldinger fra styret og klubben får du alltid så lenge du er påmeldt. Vil du ikke ha dem, melder du deg av.</p>'
               '<button class="btn">Lagre varsler</button> <button type="button" class="btn alt" id="varsel-av">Meld meg av</button><p class="status" role="status"></p></form>'
               '<p class="when">Du kan også melde deg av med lenken nederst i hver e-post. Adressen brukes bare til disse varslene.</p>')
    minprofil = ('<p class="when">Beta: tallene bygger på åpne resultater og kan være ufullstendige. Se <a href="medlem.html#statistikk">Statistikk</a> for mer.</p><div id="min-valg"><label for="min-spiller">Hvem er du?</label><select id="min-spiller"><option value="">Velg navnet ditt</option></select>'
                 '<p class="when">Valget huskes på denne enheten, så profilen din åpner seg neste gang.</p></div>'
                 '<form id="min-lås" class="card skjema" hidden><p><strong>Profilen er låst med en personlig kode.</strong></p>' + kodefelt("min-lås-kode", "Personlig kode") +
                 '<label class="forbli"><input type="checkbox" id="min-lås-forbli"> Husk koden på denne enheten i 30 dager</label><button class="btn">Åpne profilen</button><p class="status" role="status"></p><p class="when">Glemt koden? Be styret nullstille den.</p></form>'
                 '<div id="min-profil"></div>'
                 '<div id="min-kode" class="card skjema" hidden><h4 id="min-kode-tittel"></h4><p class="when" id="min-kode-tekst"></p>'
                 '<form id="min-kode-form">' + '<div id="min-kode-gammel-boks">' + kodefelt("min-kode-gammel", "Nåværende personlige kode", "current-password") + '</div>' + kodefelt("min-kode-ny", "Ny personlig kode (minst 4 tegn)", "new-password") +
                 '<button class="btn" id="min-kode-knapp"></button><p class="status" role="status"></p></form></div>'
                 '<div id="min-kort" class="card" hidden><h4>Månedskort</h4><p id="min-kort-status"></p><p class="when" id="min-kort-venter" hidden></p><p><a class="btn" id="min-kort-kjop" href="#medlem/manedskort">Kjøp eller forny månedskort</a></p></div>'
                 '<div id="min-kontakt" class="card skjema" hidden><h4>Kontaktinformasjon</h4><p>Legg gjerne inn <strong>telefonnummer</strong>. Det gjør det lett for lagleder og andre i klubben å nå deg. Er du under 18 år, kan du legge inn en forelders nummer.</p>'
                 '<p class="when">Kontaktinfo vises bare for medlemmer som har logget på med en personlig kode. Du kan slette den når som helst ved å tømme feltene og lagre.</p><p id="min-kontakt-hint" class="when" hidden></p>'
                 '<form id="min-kontakt-lås" hidden>' + kodefelt("min-kontakt-kode", "Skriv din personlige kode for å se og endre kontaktinfoen", "current-password") + '<button class="btn">Åpne</button><p class="status" role="status"></p></form>'
                 '<form id="min-kontakt-form" hidden><label for="min-tlf">Telefon (anbefalt)</label><input id="min-tlf" name="telefon" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="For eksempel 986 36 801"><p class="when">Er du under 18 år, kan du legge inn en forelders nummer.</p>'
                 '<label for="min-epost">E-post</label><input id="min-epost" name="epost" type="email" autocomplete="email" maxlength="120"><button class="btn">Lagre kontaktinfo</button><p class="status" role="status"></p></form></div>')
    kvittering = ('<div class="card skjema"><h4>Slik får du månedskort</h4><ol class="steg"><li>Betal med Vipps til <strong>509233</strong>. Skriv «Månedskort» og navnet ditt i meldingen.</li>'
                  '<li>Last opp bilde av kvitteringen under og send den til styret.</li><li>Styret sjekker betalingen og registrerer kortet. Kortet gjelder fra det er registrert.</li></ol>'
                  '<form id="kvit-form"><label for="kvit-navn">Navn</label><input id="kvit-navn" name="navn" list="kvit-navnliste" maxlength="80" autocomplete="off" required><datalist id="kvit-navnliste"></datalist>'
                  '<label for="kvit-epost">E-post til påminnelse dagen før kortet går ut (valgfritt)</label><input id="kvit-epost" name="epost" type="email" maxlength="120" autocomplete="email">'
                  '<label for="kvit-fil">Kvittering (bilde eller PDF)</label><input id="kvit-fil" name="fil" type="file" accept="image/*,.pdf" required>'
                  '<label for="kvit-merknad">Merknad (valgfritt)</label><input id="kvit-merknad" name="merknad" maxlength="300">'
                  '<button class="btn">Send kvittering til styret</button><p class="status" role="status"></p></form></div>')
    dok = ('<ul id="dok-liste"></ul><p id="dok-status" role="status"></p>'
           )
    medlem = (f'<section class="portal"><h2>Logg inn</h2>{av}<p>Skriv inn koden du har fått. Det er samme innlogging for hele nettsiden: medlemskode, UK-kode, styrekode eller treningskode. Du kommer rett til det koden gir deg tilgang til. Medlemskoden åpner også ungdomsprogrammet.</p>' + innlogging("medlem-inn", "Medlemskode", True)
      + '<details class="card pers"><summary>Har du laget en personlig kode? Logg inn med den</summary><form id="medlem-pers" class="skjema"><label for="pers-navn">Fullt navn</label><input id="pers-navn" name="navn" autocomplete="name" maxlength="80" required placeholder="Slik navnet står i medlemslisten">'
      + kodefelt("pers-kode", "Din personlige kode", "current-password").replace('id="pers-kode"', 'id="pers-kode" name="pkode"')
      + '<label class="forbli"><input type="checkbox" name="forbli"> Forbli pålogget på denne enheten i 30 dager (også med personlig kode)</label><button class="btn">Logg inn</button><p class="status" role="status"></p></form></details>'
      + '<div id="medlem-innhold" hidden>'
      + del_("", '<div id="melding-boks" class="melding" hidden></div>' + drift_melding() + '<div class="snarveier"><h3>Snarveier</h3>' + fliser([("medlem/laguttak","Neste runde","Laguttak og meld forfall"),("medlem/minprofil","Min profil","Dine tall og kontaktinfo"),("medlem/snitt","Snittliste","Topp 10 og resten av klubben"),("medlem/manedskort","Månedskort","Betal med Vipps")]) + '</div><h3>Alt på medlemssiden</h3>' + kategori_fliser(MEDLEMSKAT, MEDLEMSDELER, "medlem")) + kategori_sider(MEDLEMSKAT, MEDLEMSDELER, "medlem")
      + del_("laguttak", drift_melding() + '<details class="card"><summary>Se telefonnummer til lagleder</summary><form id="ut-lås" class="skjema"><p>Du må ha laget en personlig kode under Min side.</p><label for="ut-navn">Hvem er du?</label><select id="ut-navn"><option value="">Velg navnet ditt</option></select>' + kodefelt("ut-kode", "Din personlige kode", "current-password") + '<button class="btn" type="submit">Vis telefon</button><p class="status" role="status"></p></form></details><div id="uttak-side"></div><h3 id="forfall-anker">Meld forfall</h3>' + forfall + fliser([("medlem/lagleder","Lagleder og egenandeler","Info til lagledere"),("medlem/skjema/egenandel","Egenandel, ligaspill","Meld inn innbetalingen")])) + del_("lagleder", les("innhold/lagleder.html") + fliser([("medlem/skjema/egenandel","Egenandel, ligaspill","Meld inn innbetalingen"),("medlem/skjema/kjoring_liga","Kjøregodtgjørelse, ligaspill","Kilometer, bom og parkering")])) + del_("kalender", kalender) + del_("tall", '<div class="faner tall-faner" role="tablist" aria-label="Tall og lister"><button type="button" role="tab" data-tf="snitt" aria-selected="true">Snitt</button><button type="button" role="tab" data-tf="ranking" aria-selected="false">Ranking</button><button type="button" role="tab" data-tf="statistikk" aria-selected="false">Topplister (beta)</button><button type="button" role="tab" data-tf="merker" aria-selected="false">Merker (beta)</button><button type="button" role="tab" data-tf="minprofil" aria-selected="false">Min profil</button></div>'
        + '<div data-tp="snitt">' + snitt + '</div><div data-tp="ranking" hidden>' + ranking + '</div><div data-tp="statistikk" hidden>' + statistikk + '</div><div data-tp="merker" hidden>' + merker + '</div><div data-tp="minprofil" hidden>' + minprofil + '</div>') + del_("kontakter", kontakter) + del_("varsler", varsler) + del_("manedskort", les("innhold/vipps.html") + kvittering)
      + del_("skjema", "<p>Velg skjema. Det sendes til klubbens e-post gjennom en tjeneste hos Google.</p>" + fliser([("medlem/skjema/"+i,t,"") for i,t,_ in skjemaer]))
      + "".join(del_("skjema/"+i, f) for i,_,f in skjemaer)
      + del_("dokumenter", dok) + '<p><button type="button" class="lenke" id="medlem-ut">Logg ut</button></p></div></section>')
    uk = ('<div id="uk-verktoy" hidden><h3>Laguttak</h3><div class="skjema"><label for="uk-runde">Runde</label><select id="uk-runde"></select>'
      '<label for="uk-dato">Første spilledag</label><input id="uk-dato" type="date"><p class="when" id="uk-runde-status" aria-live="polite"></p>'
      '<details><summary>Legg til en runde som mangler</summary><input id="uk-nyrunde" type="number" min="1" max="30" aria-label="Rundenummer"><button type="button" class="btn" id="uk-ny">Legg til</button></details></div>'
      '<div id="uk-info"></div><p class="when">Merk av i sirkelen for lagleder.</p><div class="grid" id="uk-lag"></div>'
      '<div class="skjema"><button type="button" class="btn" data-lagre="nei">Lagre utkast</button> <button type="button" class="btn" data-lagre="ja">Publiser laget</button><p id="uk-status" role="status"></p></div>'
      '<h3>Uttak gjennom sesongen</h3><p class="when">Hvem som har spilt hver runde, med farge per lag (fra forbundets registreringer, én runde teller én gang uansett antall kamper), pluss runder som er publisert men ikke spilt ennå. Registreringene oppdateres hver time, så siste runde kan mangle noen timer.</p><div id="uk-oversikt"></div>'
      '<h3>Dokumenter og guider</h3><ul id="uk-dok-liste"></ul><p id="uk-dok-status" role="status"></p></div>')
    tabell = lambda i, hoder: f'<div class="rull"><table class="stilling register"><thead><tr>{"".join(f"<th>{h}</th>" for h in hoder)}</tr></thead><tbody id="{i}"></tbody></table></div>'
    kort = ('<p id="kort-sum"></p><form id="kort-form" class="skjema"><label for="kort-navn">Navn</label><input id="kort-navn" name="navn" list="kort-navnliste" maxlength="80" autocomplete="off" required><datalist id="kort-navnliste"></datalist>'
      '<label for="kort-epost">E-post til påminnelse (egen eller foresattes)</label><input id="kort-epost" name="epost" type="email" maxlength="120" autocomplete="off">'
      '<label for="kort-dato">Dato kjøpt</label><input id="kort-dato" name="kjopt" type="date" required><button class="btn">Registrer</button></form><p id="kort-status" role="status"></p>'
      '<p class="when">Kortet varer én måned. Påminnelse sendes på e-post dagen før det går ut.</p>'
      + tabell("kort-liste", ["Navn", "Kjøpt", "Utløper", "Dager igjen", "Påminnelse", "Valg"]))
    medlemsliste = ('<p>Alle medlemmer i listen. Telefon og e-post vises bare her for styret og for medlemmer med personlig kode. «Fjern» tar medlemmet ut av listen (med kontaktinfo og personlig kode), og import eller klubbsiden legger det ikke inn igjen. «Finn duplikater» slår sammen navn der samme person står med flere etternavn.</p>'
      '<label for="ml-sok">Søk</label><input id="ml-sok" type="search" autocomplete="off" placeholder="Navn, telefon eller e-post"><p id="ml-sum" class="when" role="status"></p><p><button class="btn" type="button" id="ml-rydd">Finn duplikater</button></p><div id="ml-dup" hidden></div><p id="ml-status" role="status"></p>'
      + tabell("ml-liste", ["Navn", "Lisens", "Månedskort", "Personlig kode", "Telefon", "E-post", "Varsler", "Valg"]))
    lisens = '<p id="lisens-sum"></p><p id="lisens-status" role="status"></p>' + tabell("lisens-liste", ["Navn", "Lisens til NBF"])
    profilkoder = '<p>Spillere kan lage en personlig kode som låser «Min profil». Glemmer noen koden, nullstiller du den her. Spilleren kan da lage en ny.</p><p id="pk-status" role="status"></p><ul id="pk-liste" class="liste"></ul>'
    varselliste = ('<p>Medlemmer melder seg selv på varsler, men du kan også legge til folk her. De får en e-post om at de er lagt til, med lenke for å melde seg av. Meldinger fra styret går til alle på lista. Alle som har e-post i kontaktinfoen legges automatisk på lista (laguttak). Laguttak-varselet går bare til dem som er tatt ut. De kan melde seg av med lenken i hver e-post, og blir da ikke lagt inn igjen.</p>'
      '<form id="ab-form" class="card skjema"><label for="ab-navn">Navn</label><input id="ab-navn" name="navn" list="ab-navnliste" maxlength="80" autocomplete="off" placeholder="Velg fra lista, så virker uttaksvarselet"><datalist id="ab-navnliste"></datalist>'
      '<label for="ab-epost">E-post</label><input id="ab-epost" name="epost" type="email" maxlength="120" autocomplete="off" required>'
      '<fieldset class="avhuk"><legend>E-post om</legend><label><input type="checkbox" name="uttak" checked> Laguttak</label> <label><input type="checkbox" name="turneringer"> Nye turneringer</label></fieldset>'
      '<button class="btn">Legg til</button><p class="status" role="status"></p></form>'
      '<p id="ab-sum" class="when"></p><ul id="ab-liste" class="liste"></ul><p id="ab-status" role="status"></p>')
    importer = ('<p>Eksporter medlemslisten fra klubbadmin (CSV eller Excel) og last den opp her. Filen leses i nettleseren din og sendes bare til klubbens Google-ark. Den legges <strong>ikke</strong> på nettsiden.</p>'
      '<p class="when">Bare nye medlemmer legges til. Ingen eksisterende medlemmer, koder eller kontaktinfo som medlemmene selv har lagt inn, overskrives.</p>'
      '<div class="card skjema"><label for="imp-fil">Fil (CSV, TXT eller Excel .xlsx)</label><input id="imp-fil" type="file" accept=".csv,.txt,.tsv,.xlsx"><p id="imp-status" class="status" role="status"></p>'
      '<div id="imp-kart" hidden><h4>Kolonner</h4><p class="when">Sjekk at kolonnene er riktig valgt.</p>'
      '<label for="imp-navn">Navn (eller fornavn)</label><select id="imp-navn"></select><label for="imp-etter">Etternavn (hvis navnet er delt)</label><select id="imp-etter"></select>'
      '<label for="imp-id">Medlemsnummer / NBF-id</label><select id="imp-id"></select><label for="imp-epost">E-post</label><select id="imp-epost"></select><label for="imp-tlf">Telefon</label><select id="imp-tlf"></select>'
      '<label class="avhuk" for="imp-kontakt"><input type="checkbox" id="imp-kontakt"> Importer også telefon og e-post (vises bare for medlemmer med personlig kode, og bare der medlemmet ikke har lagt inn selv)</label>'
      '<div id="imp-vis" class="rtab"></div><button class="btn" id="imp-knapp" type="button">Importer</button></div></div>')
    kontaktinfo = ('<p>Legg til eller endre telefon og e-post for et medlem. Medlemmene kan også legge inn selv under Min profil. Tomme felt sletter kontaktinfoen. Den vises bare for medlemmer som har laget personlig kode.</p>'
      '<form id="kt-form" class="card skjema"><label for="kt-navn">Medlem</label><select id="kt-navn" name="id" required><option value="">Velg medlem</option></select>'
      '<label for="kt-tlf">Telefon</label><input id="kt-tlf" name="telefon" type="tel" maxlength="20"><label for="kt-epost">E-post</label><input id="kt-epost" name="epost" type="email" maxlength="120">'
      '<button class="btn">Lagre</button><p class="status" role="status"></p></form><p id="kt-sum" class="when"></p><ul id="kt-liste" class="liste"></ul>')
    dokstyre = ('<form id="dok-last" class="card skjema"><label for="dok-fil">Fil (PDF, Word, Excel eller bilde, høyst 5 MB)</label>'
      '<input id="dok-fil" name="fil" type="file" accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg" required><label for="dok-synlig">Hvem kan se den?</label>'
      '<select id="dok-synlig" name="synlig"><option value="styre">Bare styret</option><option value="uk">Bare uttakskomiteen og styret</option><option value="medlem">Alle medlemmer</option></select>'
      '<button class="btn">Last opp</button><p class="status" role="status"></p></form><ul id="styre-liste"></ul><p id="styre-status" role="status"></p>')
    def felt(n, t, type="text", valgfri=False, rader=0):
        a = f'id="klubb-{n}" name="{n}"' + ("" if valgfri else " required")
        inn = f'<textarea {a} rows="{rader}"></textarea>' if rader else f'<input {a} type="{type}">'
        return f'<label for="klubb-{n}">{t}</label>{inn}'
    def skjemaet(*deler):
        return '<form class="skjema klubbskjema">' + "".join(deler) + '<button class="btn">Lagre</button><p class="status" role="status"></p></form>'
    merk = '<p>Endringer vises på de åpne sidene med en gang.</p>'
    prishjelp = ", én per linje: Tekst: pris"
    klubb = merk + skjemaet("<h4>Kontakt</h4>", felt("adresse", "Adresse"), felt("epost", "Klubbens e-post, slik den vises", "email"),
        felt("kontakt_navn", "Kontaktperson for nye"), felt("kontakt_tlf", "Telefon til kontaktpersonen", "tel"),
        "<h4>Styret</h4>", '<label for="klubb-styret_kilde">Styret som vises hentes fra</label><select id="klubb-styret_kilde" name="styret_kilde"><option value="manuell">Listen under</option><option value="data2">data2.bowling.no</option></select>',
        felt("styret", "Én person per linje: Navn, rolle", rader=7))
    priser = merk + skjemaet(felt("sesong", "Sesong"), felt("kontingent", "Kontingent" + prishjelp, rader=8),
        felt("treningspriser", "Treningspriser" + prishjelp, rader=6), felt("manedskort_pris", "Pris på månedskort, som tekst", valgfri=True),
        '<p class="when">Vippsnummeret kan ikke endres her.</p>')
    ungdom = merk + skjemaet(felt("ungdom_nar", "Når"), felt("ungdom_hvor", "Hvor"), felt("ungdom_pris", "Pris"), felt("spond", "Lenke til Spond-gruppa", "url"))
    tf = lambda n, t, type="text", valgfri=True, rader=0: (f'<label for="turn-{n}">{t}</label>' + (f'<textarea id="turn-{n}" name="{n}" rows="{rader}"></textarea>' if rader
        else f'<input id="turn-{n}" name="{n}" type="{type}"{"" if valgfri else " required"}>'))
    turnering = ('<p>Turneringene i terminlisten på data2.bowling.no vises av seg selv. Her kan dere legge til egne, fylle ut detaljer eller skjule en.</p>'
        '<ul id="turn-admin"></ul><p id="turn-status" role="status"></p><form id="turn-form" class="skjema"><h4 id="turn-tittel">Ny turnering</h4><input type="hidden" name="id">'
        + '<details class="trinn" open><summary><span class="tnr">1</span> Hva, når og hvor<small>Navn, datoer og sted</small></summary><div class="trinninn">'
        + tf("navn", "Navn", valgfri=False) + tf("fra", "Første dag", "date", False) + tf("til", "Siste dag (skjules etter denne)", "date", False)
        + tf("dato_tekst", "Datoer slik de skal stå (valgfritt)") + tf("sted", "Sted", valgfri=False)
        + '<label for="turn-vis">Vis turneringen på nettsiden</label><select id="turn-vis" name="vis"><option value="ja">Ja</option><option value="nei">Nei</option></select></div></details>'
        + '<details class="trinn"><summary><span class="tnr">2</span> Informasjon og påmelding<small>Puljer, priser, påmelding og kontaktperson</small></summary><div class="trinninn">'
        + tf("tekst", "Puljer og annen informasjon", rader=4)
        + tf("priser", "Startkontingent, én per linje: Tekst: pris", rader=4) + tf("pamelding", "Lenke til påmelding", "url")
        + tf("kontakt", "Kontaktperson") + tf("tlf", "Telefon", "tel") + '</div></details>'
        + '<details class="trinn"><summary><span class="tnr">3</span> Plakat og oljeprofil<small>Last opp fil eller legg inn lenke</small></summary><div class="trinninn">'
        + '<fieldset class="livefelt"><legend>Plakat og oljeprofil</legend><p class="when">Last opp et bilde eller en PDF. Bilder krympes automatisk. Filen kommer på nettsiden ved neste oppdatering.</p>'
        + '<label for="turn-plakat-fil">Plakat</label><input id="turn-plakat-fil" type="file" accept="image/*,application/pdf"><p class="when turnfil" id="turn-plakat-info"></p>'
        + '<label for="turn-oljeprofil-fil">Oljeprofil</label><input id="turn-oljeprofil-fil" type="file" accept="image/*,application/pdf"><p class="when turnfil" id="turn-oljeprofil-info"></p>'
        + '<p class="when">Eller legg inn en lenke i stedet. Lenken brukes bare hvis det ikke er lastet opp noen fil.</p>'
        + tf("plakat", "Lenke til plakat", "url") + tf("oljeprofil", "Lenke til oljeprofil (bilde eller PDF)", "url") + '</fieldset></div></details>'
        + '<details class="trinn"><summary><span class="tnr">4</span> Logo og sponsorer<small>Utseende på turneringssiden</small></summary><div class="trinninn">'
        + '<fieldset class="livefelt"><legend>Logo øverst på turneringssiden</legend><p class="when">Bildet vises øverst på turneringens side. PNG med gjennomsiktig bakgrunn fungerer best. Laster du ikke opp noe, lages en enkel standardlogo av navnet på turneringen.</p>'
        + '<label for="turn-logo-fil">Logo</label><input id="turn-logo-fil" type="file" accept="image/*"><p class="when turnfil" id="turn-logo-info"></p><input type="hidden" name="logo_bilde"></fieldset>'
        + '<fieldset class="livefelt"><legend>Sponsorer og partnere</legend><p class="when">Opptil fire. La navnet stå tomt for å ikke vise plassen.</p>'
        + "".join(f'<div class="sponsorrad"><h4>Plass {i}</h4><label for="turn-sp{i}-type">Type</label><select id="turn-sp{i}-type" name="sp{i}_type"><option>Hovedsponsor</option><option>Partner</option><option>Sponsor</option></select>'
                  + tf(f"sp{i}_navn", "Navn") + tf(f"sp{i}_tekst", "Tekst, for eksempel «er hovedsponsor for turneringen.»")
                  + f'<label for="turn-sp{i}-fil">Logo</label><input id="turn-sp{i}-fil" type="file" accept="image/*"><p class="when turnfil" id="turn-sp{i}-info"></p><input type="hidden" name="sp{i}_bilde"></div>' for i in range(1, 5))
        + '</fieldset></div></details>'
        + '<details class="trinn"><summary><span class="tnr">5</span> Lotteri<small>Valgfritt</small></summary><div class="trinninn">'
        + '<fieldset class="livefelt"><legend>Lotteri</legend><label class="avhuk" for="turn-lot-ja"><input type="checkbox" id="turn-lot-ja" name="lot_ja" value="ja"> <span>Vis lotteri på turneringssiden</span></label>'
        + '<div id="turn-lot" hidden><p class="when">Betaling skjer med klubbens Vipps. Nummer og knapp er faste og kan ikke endres her.</p>'
        + tf("lot_tittel", "Navn på lotteriet, for eksempel Kulelotteri") + tf("lot_tekst", "Tekst, for eksempel «WB Bowling sponser en kule.»") + tf("lot_pris", "Pris per lodd (kr)", "number")
        + '<label for="turn-lot-fil">Bilde</label><input id="turn-lot-fil" type="file" accept="image/*"><p class="when turnfil" id="turn-lot-info"></p><input type="hidden" name="lot_bilde"></div></fieldset></div></details>'
        + '<details class="trinn"><summary><span class="tnr">6</span> Live-resultater<small>Valgfritt, hentes fra BowlingRes</small></summary><div class="trinninn">'
        + '<label class="avhuk" for="turn-live-ja"><input type="checkbox" id="turn-live-ja" name="live_ja" value="ja"> <span>Vis live-resultater fra BowlingRes</span></label>'
        + '<div id="turn-live" hidden><p class="when">Resultatene hentes fra BowlingRes og vises under turneringen. Alt utenom lenken er valgfritt. Fyller du inn cut, turbo eller Early Bird, viser siden også hvem som er videre.</p>'
        + tf("live_rapporter", "Lenke til resultatrapporten, én per linje. Du kan skrive «Tittel: lenke», for eksempel «Singel: https://…». Gi gjerne rapporten med alle starter tittelen «Alle starter», så regnes turbo over alle starter", rader=3)
        + tf("live_vis_til", "Skjul live-resultatene etter denne datoen (tom = en uke etter siste dag)", "date")
        + '<fieldset class="livefelt"><legend>Cut og kvalifisering (valgfritt)</legend><div class="rad2">'
        + tf("live_menn_topp", "Herrer: antall som er kvalifisert (topp)", "number") + tf("live_menn_direkte", "Herrer: direkte videre (topp)", "number")
        + tf("live_menn_gateway", "Herrer: plasser via turbo", "number") + tf("live_turbo_menn", "Herrer: turboserier, f.eks. 2, 5")
        + tf("live_kvinner_topp", "Damer: antall som er kvalifisert (topp)", "number") + tf("live_kvinner_direkte", "Damer: direkte videre (topp)", "number")
        + tf("live_kvinner_gateway", "Damer: plasser via turbo", "number") + tf("live_turbo_kvinner", "Damer: turboserier, f.eks. 2")
        + '</div></fieldset><fieldset class="livefelt"><legend>Early Bird (valgfritt)</legend>'
        + tf("live_eb_url", "Lenke til Early Bird-rapporten", "url") + '<div class="rad2">' + tf("live_eb_menn", "Herrer: plasser via Early Bird", "number") + tf("live_eb_kvinner", "Damer: plasser via Early Bird", "number") + '</div></fieldset>'
        + '<fieldset class="livefelt"><legend>Desperado (valgfritt)</legend><div class="rad2">' + tf("live_desp_dato", "Dato", "date") + tf("live_desp_menn", "Herrer: plasser", "number") + tf("live_desp_kvinner", "Damer: plasser", "number") + '</div></fieldset>'
        + tf("live_merknad", "Egen merknad under live-resultatene (valgfritt)") + '</div></div></details>'
        + '<button class="btn">Lagre turneringen</button> <button type="button" class="lenke" id="turn-ny">Tøm skjemaet</button><p class="status" role="status"></p></form>')
    sponsor = (merk + '<form id="sponsor-form" class="skjema"><label for="sponsor-navn">Navn på sponsor</label><input id="sponsor-navn" name="navn" maxlength="80" required>'
        '<label for="sponsor-url">Nettside (valgfritt)</label><input id="sponsor-url" name="nettside_url" type="url" placeholder="https://">'
        '<label for="sponsor-logo">Logo (PNG eller JPG)</label><input id="sponsor-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp" required>'
        '<label for="sponsor-hoved">Plassering</label><select id="sponsor-hoved" name="hoved"><option value="nei">Sponsor</option><option value="ja">Hovedsponsor</option></select>'
        '<button class="btn">Legg til</button><p class="status" role="status"></p></form><ul id="sponsor-liste"></ul><p id="sponsor-status" role="status"></p>')
    nyhet = ('<p>Skriv saker som vises på Nyheter og på forsiden. Utkast ser bare styret. En publisert sak kommer på nettsiden når siden bygges på nytt, ofte i løpet av et par minutter.</p>'
        '<details class="card journalist"><summary><strong>Spør Stine Strike</strong> <span class="when">KI-journalisten skriver et utkast for deg</span></summary>'
        '<p>Skriv hva saken skal handle om, med alle fakta, tall og navn som skal med. Stine skriver bare ut fra det du gir henne, så ta med det som er viktig. Du får et utkast i skjemaet under, og leser det gjennom før du publiserer.</p>'
        '<label for="jo-emne">Hva skal saken handle om?</label><textarea id="jo-emne" rows="6" maxlength="4000" placeholder="For eksempel: Jenny Mathiesen spilte 245 i går kveld i Solør Open. Det er hennes beste serie i år. Jonas Dammen sier at hun ligger an til finalen."></textarea>'
        '<div class="rad2"><div><label for="jo-lengde">Lengde</label><select id="jo-lengde"><option value="kort">Kort</option><option value="middels" selected>Middels</option><option value="lang">Lang</option></select></div>'
        '<div><label class="valg"><input type="checkbox" id="jo-bilde" checked> Lag bildekort</label></div></div>'
        '<p class="knapperad"><button type="button" class="btn" id="jo-knapp">Skriv saken</button><button type="button" class="btn sek" id="jo-oppsummer">Lag oppsummering av turneringen</button></p><p class="status" id="jo-status" role="status"></p></details>'
        '<form id="nyhet-form" class="skjema skriv" novalidate><input type="hidden" name="id">'
        '<h4 id="nyhet-tittel-skjema">Ny sak</h4>'
        '<div class="rad2"><div><label for="nyhet-kategori">Kategori</label><select id="nyhet-kategori" name="kategori"></select>'
        '<input id="nyhet-kategori-ny" name="kategori_ny" maxlength="30" placeholder="Navn på ny kategori" hidden></div>'
        '<div><label for="nyhet-skribent">Skribent</label><select id="nyhet-skribent" name="skribent"></select>'
        '<input id="nyhet-skribent-ny" name="skribent_ny" maxlength="60" placeholder="Navn på ny skribent (huskes)" hidden></div></div>'
        '<label for="nyhet-overskrift">Overskrift</label><input id="nyhet-overskrift" name="tittel" maxlength="120">'
        '<label for="nyhet-ingress">Ingress <span class="when">Én til to setninger som vises under overskriften</span></label><textarea id="nyhet-ingress" name="ingress" rows="3" maxlength="400"></textarea>'
        '<label for="nyhet-tekst">Hovedtekst <span class="when">Bruk knappene over for fet, kursiv, overskrifter og lenker. Tom linje gir nytt avsnitt.</span></label><textarea id="nyhet-tekst" name="tekst" rows="14" maxlength="20000"></textarea>'
        '<div class="bildevalg"><div><label for="nyhet-bilde">Bilde</label><input id="nyhet-bilde" name="bildefil" type="file" accept="image/png,image/jpeg,image/webp"></div>'
        '<div><label for="nyhet-bildetekst">Bildetekst (beskriver bildet)</label><input id="nyhet-bildetekst" name="bildetekst" maxlength="160"></div></div>'
        '<p id="nyhet-bildevis" hidden><img alt="" id="nyhet-forhaandsbilde"> <button type="button" class="lenke" id="nyhet-fjernbilde">Fjern bildet</button></p>'
        '<div class="rad2"><div><label for="nyhet-storrelse">Størrelse på overskriften</label><select id="nyhet-storrelse" name="storrelse"><option value="">Automatisk</option><option value="stor">Stor, over hele bredden</option><option value="normal">Normal</option><option value="liten">Liten</option></select></div>'
        '<div><label for="nyhet-dato">Dato</label><input id="nyhet-dato" name="dato" type="date"></div></div>'
        '<div class="knapperad"><button type="button" class="btn" data-nyhet="publisert">Publiser</button><button type="button" class="btn sek" data-nyhet="utkast">Lagre som utkast</button>'
        '<button type="button" class="btn sek" id="nyhet-vis">Forhåndsvis</button><button type="button" class="lenke" id="nyhet-ny">Tøm skjemaet</button></div>'
        '<p class="status" id="nyhet-status" role="status"></p></form>'
        '<div id="nyhet-forhaandsvisning" class="avis forhaand" hidden></div>'
        '<h4>Sakene dine</h4><ul id="nyhet-liste" class="sakliste"></ul><p id="nyhet-liste-status" role="status"></p>'
        '<details class="merknad"><summary>Skribenter og kategorier</summary><p>Standard skribenter er Solør Bowlingklubb og Styret. Skriver du et nytt navn, huskes det til neste gang. Her kan du fjerne navn du har lagt til selv.</p><ul id="skribent-liste" class="sakliste"></ul></details>')
    rapport = ('<h4>Status: turneringer denne sesongen</h4><p>Turneringene finnes automatisk fra spillernes registreringer, og seriene hentes av seg selv. Du trenger bare legge inn en lenke under hvis en turnering står som «ikke funnet» og du vet at den ligger på bowlingres.no. Utenlandske turneringer ligger ikke der, og kan stå som «ikke funnet».</p><p><button type="button" class="btn" id="turn-status-knapp">Vis status</button> <span id="turn-status-info" class="when" role="status"></span></p><ul id="turn-status" class="sakliste"></ul>'
        '<h4>Legg inn en turnering selv</h4><p>Her legger du inn resultatrapporter fra bowlingres.no, så henter vi serier for Solør-spillerne til statistikk og merker. Åpne turneringen på bowlingres.no, gå til resultatene (rapporten) og kopier lenken fra adressefeltet. Enklest er å lime inn lenken til <strong>selve turneringen</strong> (f.eks. <em>https://www.bowlingres.no/turneringer/2026/sesongstarten2026mcnr2</em>). Da finner vi alle segmentene (innledende, mellomspill, finale) selv. En lenke til ett enkelt segment (<em>…/report/segment/…/standard</em>) virker også.</p>'
        '<form id="rapport-form" class="skjema"><label for="rapport-navn">Navn på turneringen</label><input id="rapport-navn" name="navn" maxlength="80" required placeholder="For eksempel 5\'er Cup nr. 6">'
        '<label for="rapport-dato">Dato</label><input id="rapport-dato" name="dato" type="date" required>'
        '<label for="rapport-url">Lenke til rapporten</label><input id="rapport-url" name="url" type="url" required placeholder="https://www.bowlingres.no/turneringer/...">'
        '<button class="btn">Legg til rapport</button><p class="status" role="status"></p></form><h4>Rapporter som er lagt inn</h4><ul id="rapport-liste"></ul><p id="rapport-status" role="status"></p><p class="when">Rapportene fra klubbens egne turneringer som ligger i koden (innhold/rapporter.json) vises ikke her.</p>')
    melding = ('<p>Meldingen vises øverst på oversikten til medlemmene. Når dere publiserer en ny melding, flyttes den forrige til arkivet.</p>'
               '<form id="melding-form" class="skjema"><label for="melding-tittel">Overskrift</label><input id="melding-tittel" name="tittel" maxlength="100" required>'
               '<label for="melding-tekst">Melding</label><textarea id="melding-tekst" name="tekst" rows="8" maxlength="3000" required></textarea>'
               '<button class="btn">Publiser melding</button><p class="status" role="status"></p></form>'
               '<h4>Tidligere meldinger</h4><ul id="melding-liste"></ul><p id="melding-status" role="status"></p>')
    ungprogram = ('<p>Ungdomsprogrammet (egen side under Ungdom). Hver klubb eller gruppe får en <strong>treningskode</strong> (til dem som er på trening) og en <strong>trenerkode</strong>. Kodene vises bare én gang når du lager dem. Skriv dem ned og send dem til treneren. Spillerne har bare kallenavn og PIN, aldri ekte navn.</p>'
        '<div id="ung-koder" class="card" hidden></div>'
        '<form id="ung-form" class="skjema"><label for="ung-navn">Ny gruppe (klubb eller trenerhold)</label><input id="ung-navn" name="navn" maxlength="60" required placeholder="For eksempel Solør BK ungdom">'
        '<button class="btn">Lag gruppe og koder</button><p class="status" role="status"></p></form><h4>Grupper</h4><ul id="ung-liste"></ul><p id="ung-status" role="status"></p>'
        '<p class="when">Søknader fra andre klubber kommer på e-post. Godkjenner dere, lager dere en gruppe her og sender kodene til kontaktpersonen.</p>'
        '<h4>Utfordringer</h4><p class="when">Én per linje: Kategori | poeng | Tekst. Endringer gjelder alle grupper.</p>'
        '<form id="ung-utf-form" class="skjema"><textarea id="ung-utf" name="tekst" rows="14" maxlength="6000"></textarea><button class="btn">Lagre utfordringer</button><p class="status" role="status"></p></form>')
    trafikk = les("innhold/trafikk.html")
    deler = {"trafikk": trafikk, "nyheter": nyhet, "melding": melding, "manedskort": kort, "lisens": lisens, "medlemsliste": medlemsliste, "profilkoder": profilkoder, "varselliste": varselliste, "kontaktinfo": kontaktinfo, "importer": importer, "klubbinfo": klubb, "priser": priser, "ungdom": ungdom, "turneringer": turnering, "rapporter": rapport, "sponsorer": sponsor, "dokumenter": dokstyre, "ungprogram": ungprogram}
    styre = ('<div id="styre-verktoy" hidden>' + del_("", kategori_fliser(STYREKAT, STYREDELER, "admin")) + kategori_sider(STYREKAT, STYREDELER, "admin")
             + "".join(del_(i, deler[i]) for i,_,_ in STYREDELER) + '</div>')
    admin = (f'<section class="portal"><h2 id="admin-tittel">Admin</h2>{av}<p id="admin-ingress">Her logger UK og styret inn med sin kode. Er du allerede logget inn et annet sted på nettsiden, åpnes admin av seg selv.</p>' + innlogging("admin-inn", "UK-kode eller styrekode")
      + f'<div id="admin-innhold" hidden>{uk}{styre}<p><button type="button" class="lenke" id="admin-ut">Logg ut</button></p></div></section>')
    return medlem, admin

TABELLER_I_INFO = ("kontingent", "treningspriser")

def telefon(t):
    n = re.sub(r"[^0-9+]", "", t)
    return ("+47" if len(n) == 8 else "") + n

def fyll_klubbinfo(h):
    """Setter inn verdiene fra klubbinfo.json i elementer merket data-klubb og data-lenke."""
    k = json.loads(les("innhold/klubbinfo.json"))
    def fyll(m):
        tag, attr, n = m[1], m[2], m[3]
        if n == "epost": attr += f' href="mailto:{e(k[n])}"'
        if n.endswith("_tlf"): attr += f' href="tel:{telefon(k[n])}"'
        if n == "styret": inn = "".join(f'<tr><th scope="row">{e(r)}</th><td>{e(navn)}</td></tr>' for r, navn in styrerader())
        elif n in TABELLER_I_INFO:
            inn = "".join(f'<tr><th scope="row">{e(a.strip())}</th><td>{e(b.strip())}</td></tr>' for a, _, b in (x.rpartition(":") for x in k[n].split("\n")))
        else: inn = "<br>".join(e(x) for x in k[n].split("\n"))
        return f"<{tag}{attr}>{inn}</{tag}>"
    h = re.sub(r'<(\w+)((?: [\w-]+="[^"]*")*? data-klubb="(\w+)")></\1>', fyll, h)
    kart = "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote_plus(k["adresse"])
    h = re.sub(r'data-lenke="(\w+)"', lambda m: f'{m[0]} href="{e(kart if m[1] == "kart" else k[m[1]])}"', h)
    return h

def google_skript():
    data = {**json.loads(les("innhold/skjema.json")), "klubb": json.loads(les("innhold/klubbinfo.json")),
            "sponsorer": json.loads(les("innhold/sponsorer.json")),
            "turneringer": json.loads(les("innhold/turneringer.json"))}
    open("google-skjema.gs", "w", encoding="utf-8").write(les("innhold/google-skjema.mal.gs").replace("__DATA__", json.dumps(data, ensure_ascii=False, indent=1)))

SKJEMAJS = r"""document.querySelectorAll('form[data-skjema]').forEach(f=>{
 const ut=f.querySelector('.status'), knapp=f.querySelector('button[type=submit]'), sum=f.querySelector('.sum');
 if(!SKJEMA_URL)knapp.disabled=true;
 const tt=()=>{const t=f.querySelector('[name=_t]');if(t)t.value=Date.now()};tt();
 if(sum)f.addEventListener('input',()=>{const t=(+f.km.value||0)*f.dataset.sats+(+f.bom.value||0);sum.textContent='Totalsum: '+t.toFixed(2).replace('.',',')+' kr'});
 f.addEventListener('submit',async ev=>{ev.preventDefault();if(!SKJEMA_URL)return;
  knapp.disabled=true;ut.textContent='Sender ...';
  try{const svar=await(await fetch(SKJEMA_URL,{method:'POST',body:new URLSearchParams([...new FormData(f),["kode",typeof medlemskode==="string"?medlemskode:""]])})).json();
   if(!svar.ok)throw new Error(svar.melding);
   f.reset();tt();if(sum)sum.textContent='';ut.textContent='Takk, skjemaet er sendt til klubben.';varsel('Skjemaet er sendt','Takk! Klubben har fått det.');}
  catch(feil){ut.textContent='Vi fikk ikke bekreftet at skjemaet ble sendt. '+(feil.message||'')+' Ta kontakt på solorbowlingklubb@gmail.com før du sender på nytt.';}
  knapp.disabled=false;});
});"""

FELLES = r"""const e=t=>String(t??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const lang=d=>new Date(d+'T12:00').toLocaleDateString('nb-NO',{day:'numeric',month:'long',year:'numeric'});
// Tydelig bekreftelse etter innsending. Forsvinner av seg selv etter 20 sekunder, eller når man trykker OK.
function varsel(tittel,tekst){
 let v=document.getElementById('varsel');if(!v){v=document.createElement('div');v.id='varsel';document.body.append(v)}
 clearTimeout(varsel.t);v.className='varsel';v.setAttribute('role','status');v.hidden=false;
 v.innerHTML='<span class="vikon" aria-hidden="true">✓</span><div class="vtekst"><strong></strong><span></span></div><button type="button" class="vlukk">OK</button>';
 v.querySelector('strong').textContent=tittel;v.querySelector('.vtekst span').textContent=tekst||'';
 const lukk=()=>{v.hidden=true;clearTimeout(varsel.t)};v.querySelector('.vlukk').onclick=lukk;varsel.t=setTimeout(lukk,20000)}
"""
KAMPJS = r"""(()=>{
const $=id=>document.getElementById(id)||document.createElement("div");
const LF=["#b3202e","#0a678f","#2a7a56","#e87423","#7b3fb0","#8a6d0b"],farge=n=>LF[Math.max(0,LIGAER.findIndex(x=>x[1]===n))%LF.length];
const nå=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
const tid=k=>(k.dato||'')+(k.tid||'')+k.id;
const AVD={};LIGAER.forEach(([id,n,a])=>AVD[n]=[id,a]);
const DET=(typeof KAMPDETALJER!=='undefined'&&KAMPDETALJER.kamper)||{};
const kampside=k=>{const a=AVD[k.liga];return a?`https://data2.bowling.no/liga/sesong/${SESONG}/${a[1]}/${a[0]}/kamp/${k.id}`:''};
const rad=k=>{const n=e(k.hjemme)+' – '+e(k.borte);
 const topp=(k.dato?new Date(k.dato+'T12:00').toLocaleDateString('nb-NO',{weekday:'short',day:'numeric',month:'short'})+' kl. '+k.tid:'Spilt')+' · '+(/^Solør/.test(k.hjemme)?'Hjemme':'Borte');
 const lenke=!k.pinner?n:DET[k.id]?`<a href="#kamp-${e(k.id)}" data-kampvis="${e(k.id)}">${n}</a>`:kampside(k)?`<a href="${kampside(k)}">${n}</a>`:n;
 return `<li><span class="when">${e(topp)}</span><strong>${lenke}</strong>${k.pinner?`<div class="res">${e(k.pinner)} pinner${k.poeng?', poeng '+e(k.poeng):''}</div>`:''}</li>`};
const liste=l=>`<ul class="matches">${l.map(rad).join('')}</ul>`;
const tabell=n=>{const t=TABELLER.tabeller[n];if(!t)return '<p>Tabellen er ikke hentet ennå.</p>';
 return `<div class="rull"><table class="stilling"><thead><tr><th>#</th><th>Lag</th><th>K</th><th>Snitt</th><th>Banep.</th><th>Kampp.</th></tr></thead><tbody>${t.map(r=>`<tr${/^Solør/.test(r.lag)?' class="oss"':''}>${['pl','lag','k','snitt','banep','kampp'].map(f=>`<td>${e(r[f])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`};
const dialog=document.createElement('dialog');dialog.id='kampdialog';dialog.setAttribute('aria-label','Kampresultat');document.body.appendChild(dialog);
const lagtabell=(navn,sp)=>{const n=Math.max(...sp.map(x=>x.spill.length)),sum=Array.from({length:n},(_,i)=>sp.reduce((a,x)=>a+(x.spill[i]||0),0)),tot=sp.reduce((a,x)=>a+x.sum,0);
 return `<h4${/^Solør/.test(navn)?' class="oss"':''}>${e(navn)}</h4><div class="rull"><table class="stilling kamp"><thead><tr><th>Spiller</th>${sum.map((_,i)=>`<th class="t">S${i+1}</th>`).join('')}<th class="t">Sum</th></tr></thead><tbody>`
  +sp.map(x=>`<tr><td>${e(x.navn)}</td>${x.spill.map(v=>`<td class="t${v>=250?' hoy':''}">${v}</td>`).join('')}<td class="t"><b>${x.sum}</b></td></tr>`).join('')
  +`</tbody><tfoot><tr><th>Lag</th>${sum.map(v=>`<th class="t">${v}</th>`).join('')}<th class="t">${tot}</th></tr></tfoot></table></div>`};
const åpneKamp=id=>{const k=KAMPER.kamper.find(x=>x.id===id),d=DET[id];if(!k||!d)return;
 const nårtekst=d.dato?new Date(d.dato+'T12:00').toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(d.tid?' kl. '+d.tid:''):'';
 dialog.innerHTML=`<form method="dialog"><button class="lukk" aria-label="Lukk">×</button></form><p class="when">${e(k.liga)}${nårtekst?' · '+e(nårtekst):''}</p><h3>${e(k.hjemme)} – ${e(k.borte)}</h3>`
  +`<p class="kampres"><b>${e(k.pinner||'')}</b> pinner${k.poeng?' · poeng <b>'+e(k.poeng)+'</b>':''}</p>`+lagtabell(k.hjemme,d.hjemme)+lagtabell(k.borte,d.borte)
  +(kampside(k)?`<p><a href="${kampside(k)}">Full kampside på data2.bowling.no</a></p>`:'');
 dialog.showModal()};
document.addEventListener('click',ev=>{const a=ev.target.closest('[data-kampvis]');if(a){ev.preventDefault();åpneKamp(a.dataset.kampvis)}
 else if(ev.target===dialog)dialog.close()});
$('ligaer').innerHTML=LIGAER.map(([id,navn])=>{
 const alle=KAMPER.kamper.filter(k=>k.liga===navn&&!k['strøket']);
 const kom=alle.filter(k=>!k.pinner&&k.dato>=nå).sort((a,b)=>tid(a).localeCompare(tid(b)));
 const snart=kom.filter(k=>Date.parse(k.dato)-Date.parse(kom[0].dato)<=2*864e5), senere=kom.slice(snart.length);
 const spilt=alle.filter(k=>k.pinner).sort((a,b)=>tid(b).localeCompare(tid(a))).slice(0,3);
 return `<div class="card liga" style="--lf:${farge(navn)}"><h3>${e(navn)}</h3><div class="to"><div>`
  +(snart.length?'<h4>Neste kamper</h4>'+liste(snart):'<p>Ingen kamper hentet ennå.</p>')
  +(senere.length?`<details><summary>${senere.length} senere kamper</summary>${liste(senere)}</details>`:'')
  +`</div><div><h4>Tabell</h4>${tabell(navn)}<p><a href="https://data2.bowling.no/liga/sesong/${SESONG}/${AVD[navn][1]}/${id}">Full tabell og resultater</a></p></div></div></div>`}).join('');
const lag=Object.entries(TABELLER.tabeller).flatMap(([n,t])=>t.filter(r=>/^Solør/.test(r.lag)).map(r=>({n,...r})));
$('status').innerHTML=lag.map(r=>`<div class="card brikke ligabrikke" style="--lf:${farge(r.n)}"><span class="when">${e(r.n)}</span><b>${e(r.pl)}. plass</b>${e(r.lag)} · ${e(r.kampp)} kamppoeng</div>`).join('');
const spilte=KAMPER.kamper.filter(k=>k.pinner).sort((a,b)=>tid(b).localeCompare(tid(a)));
const sisteRunde=[];LIGAER.forEach(([id,n])=>{const sp=spilte.filter(k=>k.liga===n);if(!sp.length)return;
 const r=Math.max(...sp.map(k=>k.runde||0));let g=r?sp.filter(k=>k.runde===r):sp.filter(k=>sp[0].dato&&k.dato&&Date.parse(sp[0].dato)-Date.parse(k.dato)<=3*864e5);
 if(!g.length)g=sp.slice(0,2);sisteRunde.push([n,r,g])});
$('siste').innerHTML=sisteRunde.map(([n,r,g])=>`<div class="card ligakort" style="--lf:${farge(n)}"><span class="ligamerke">${e(n)}${r?' · runde '+r:''}</span><ul>${g.map(rad).join('')}</ul></div>`).join('')||'<p>Ingen resultater ennå.</p>';
const fakta=[], tusen=n=>n.toLocaleString('nb-NO');
const lagsum=spilte.flatMap(k=>{const p=k.pinner.split('–').map(Number);return [[k.hjemme,k.borte,p[0],k.liga],[k.borte,k.hjemme,p[1],k.liga]]}).filter(x=>/^Solør/.test(x[0])).sort((a,b)=>b[2]-a[2])[0];
if(lagsum)fakta.push([tusen(lagsum[2]),'pinner er høyeste lagresultat Solør har spilt denne sesongen, i kampen mot '+lagsum[1]+' ('+lagsum[3]+')']);
const medPoeng=spilte.filter(k=>k.poeng).map(k=>{const p=k.poeng.split('–').map(x=>parseFloat(x.replace(',','.')));return /^Solør/.test(k.hjemme)?p[0]-p[1]:p[1]-p[0]});
if(medPoeng.length)fakta.push([medPoeng.filter(d=>d>0).length+' av '+medPoeng.length,'registrerte kamper med poeng har Solør vunnet']);
$('visste').innerHTML=fakta.map(([t,x])=>`<div class="card brikke"><b>${e(t)}</b>${e(x)}</div>`).join('');
$('pameldte').innerHTML=`<strong>${e(PAMELDTE.spillere)} spillere fra Solør</strong> er påmeldt, med ${e(PAMELDTE.starter)} starter (per ${e(lang(PAMELDTE.oppdatert))}).`;
$('oppdatert').textContent='Hentet fra data.bowling.no '+lang(KAMPER.oppdatert);
})();"""
def data(navn, fil):
    return f"const {navn}={les(fil).replace('<', chr(92)+'u003c')};\n"

# Deltakertallet gjelder bare denne turneringen (se PAMELDTE_URL i hent_kamper.py)
PAMELDING = "https://www.bowlingres.no/turneringer/2026/solropen2026mcnr6/deltagere"

def sponsorbaand():
    """Sponsorbånd under hovedbildet på forsiden: hovedsponsor, store sponsorer og øvrige (ruller av seg selv, kan flyttes for hånd)."""
    sp = json.loads(les("innhold/sponsorer.json"))
    def logo(x):
        bilde = f'<img src="{e(x["bilde"])}" alt="{e(x["navn"])}">'
        n = x.get("nettside", "")
        return f'<a href="{e(n)}" rel="noopener" target="_blank">{bilde}</a>' if n.startswith("https://") else f'<span>{bilde}</span>'
    ut = lambda n: "".join(logo(x) for x in sp if x.get("nivaa") == n)
    return les("innhold/sponsorbaand.html").replace("__HOVED__", ut("hoved")).replace("__STOR__", ut("stor")).replace("__OVRIG__", ut("ovrig"))

def sponsorer_html():
    s = json.loads(les("innhold/sponsorer.json"))
    ut = lambda h: "".join(f'<img src="{e(x["bilde"])}" alt="{e(x["navn"])}" loading="lazy">' for x in s if x["hoved"] == h)
    return les("innhold/sponsorer.html").replace("__HOVED__", ut("ja")).replace("__ANDRE__", ut("nei"))

def klubbside():
    d = json.loads(les("site/klubbdata.json"))
    lag = sorted({(k[side], k["liga"]) for k in json.loads(les("site/kamper.json"))["kamper"] for side in ("hjemme", "borte")
                  if re.match(r"^Solør( BK)?( \d)?$", k[side])})
    tall = [("Stiftet", d.get("stiftet", "")[:4]), ("Medlemmer", d.get("medlemmer")), ("Med gyldig lisens", d.get("gyldige")), ("Lag i ligaen", len(lag))]
    brikker = "".join(f'<div class="card brikke"><span class="when">{n}</span><b>{e(str(v))}</b></div>' for n, v in tall if v)
    enheter = {}
    for v in d.get("verv", []):
        if v["enhet"] != "Styret" and v["rolle"] != "Spiller": enheter.setdefault(v["enhet"], []).append(v)
    verv = "".join(f'<h4>{e(n)}</h4><ul class="verv">' + "".join(f'<li>{e(x["navn"])}' + (f', {e(x["rolle"].lower())}' if x["rolle"] != "Medlem" else "") + '</li>' for x in l) + "</ul>"
                   for n, l in enheter.items())
    lagliste = "<table style='max-width:560px'>" + "".join(f'<tr><th scope="row">{e(n)}</th><td>{e(l)}</td></tr>' for n, l in lag) + "</table>"
    return (les("innhold/klubben.html").replace("__NOKKELTALL__", brikker).replace("__VERV__", verv or "<p>Ingen verv hentet.</p>")
            .replace("__LAG__", lagliste if lag else "<p>Ingen lag hentet ennå.</p>"))

def styrerader():
    """Styret som [(rolle, navn)], skrevet inn for hånd eller hentet fra data2."""
    k = json.loads(les("innhold/klubbinfo.json"))
    if k["styret_kilde"] == "data2":
        l = [(v["rolle"], v["navn"]) for v in json.loads(les("site/klubbdata.json")).get("verv", []) if v["enhet"] == "Styret"]
        if l: return l
    deler = (x.partition(",") for x in k["styret"].split("\n"))
    return [((r.strip() or "medlem").capitalize(), n.strip()) for n, _, r in deler]

def innhold(utkast):
    open("site/rapporter.json", "w", encoding="utf-8").write(les("innhold/rapporter.json"))   # turneringsrapporter Google henter serier fra
    saker = nyheter(utkast)
    ligaer = [[i, n, HK.AVDELING[i]] for i, n in HK.LIGAER.items()]
    # forsiden viser nyeste publiserte sak, utkast bare hvis ingenting er publisert
    publisert = [s for s in saker if not s[0]]
    nyeste = '<div class="sistenytt">' + "".join(x[2] for x in (publisert or saker)[:2]) + '</div>' if saker else "<p>Ingen nyheter er publisert ennå.</p>"
    turnering = ('<section id="kommende" hidden><h2>Kommende turnering</h2><div class="card"><a id="k-logo" class="turnlogo" href="turneringer.html" hidden><img src="bilder/solor-open-logo.png" alt="Solør Open 2026 by WB Bowling, 10.–20. desember" width="900" height="462"></a><h3 id="k-navn"></h3><p id="k-info"></p>'
                 f'<p id="pameldte" data-adresse="{PAMELDING}"></p><p class="btns"><a class="btn" id="k-pamelding">Meld deg på</a><a class="btn alt" href="turneringer.html" id="k-alle">Turneringsside</a></p></div></section>')
    prøv = ('<section class="prov"><h2>Ny i bowling? Prøv selv</h2><p>Barn og unge fra 6 til 18 år kan komme på ungdomsidrett: <strong data-klubb="ungdom_nar"></strong>, <span data-klubb="ungdom_hvor"></span>. Første gang på ungdomstrening er gratis.</p>'
            '<div class="galleri provbilder"><a href="bilder/ung-2.jpg"><img src="bilder/ung-2.jpg" loading="lazy" alt="Trener forklarer og viser retning til ungdommer på trening"></a><a href="bilder/ung-3.jpg"><img src="bilder/ung-3.jpg" loading="lazy" alt="Ungdomsleir 2026: spillere og ledere i turkise t-skjorter i Bowlinghallen Solør"></a><a href="bilder/ung-4.jpg"><img src="bilder/ung-4.jpg" loading="lazy" alt="Ung spiller i ferd med å slippe kula"></a></div><p class="alle"><a href="ungdom.html">Se flere bilder og mer om ungdomsidretten</a></p>'
            '<div class="provkort">'
            '<a class="provkort-spill" href="spill.html">' + les('innhold/bowlingspill-logo.svg') + '<strong>Prøv våre bowlingspill</strong><span>Lykkehjul, bingo, trivia og flere spill å ha på mobilen mens dere bowler.</span><em class="btn">Se bowlingspillene</em></a>'
            '<a href="quiz.html"><strong>Hva slags bowler er du?</strong><span>Fem raske spørsmål, og vi sier hvilken type du er.</span><em class="btn alt">Ta quizen</em></a>'
            '<a href="prov-trening.html"><strong>Prøv en gratis ungdomstrening</strong><span>For 6–18 år. Legg igjen navn og telefon, så ringer vi deg opp.</span><em class="btn alt">Meld meg på</em></a>'
            '</div><p class="btns"><a class="btn" href="https://medlemskap.nif.no/493534">Bli medlem</a><a class="btn alt" href="ungdom.html">Ungdomsidrett</a><a class="btn alt" href="foreldre.html">For foreldre</a><a class="btn alt" href="ny-i-klubben.html">Les mer for deg som er ny</a></p></section>')
    ligaguide = ('<section class="ligaguide"><h2>Liga</h2><p>Kamper, tabeller og resultater for alle lagene våre, i alle divisjonene, finner du på ligasiden.</p>'
                 '<p class="alle"><a class="btn" href="liga.html">Gå til ligasiden</a></p></section>')
    forside = (f'<section><h2>Siste nytt</h2>{nyeste}<p class="alle"><a class="btn" href="nyheter.html">Alle nyheter</a></p></section>' + turnering + les("innhold/omraade.html").replace("__EMBED__", "https://www.google.com/maps?q=" + urllib.parse.quote_plus(json.loads(les("innhold/klubbinfo.json"))["adresse"]) + "&z=16&output=embed")
               + prøv +
               '<section><h2>Slik ligger vi an</h2><div class="grid" id="status"></div></section>'
               '<section><h2>Siste resultater</h2><p class="when" id="oppdatert"></p><div class="grid" id="siste"></div></section>'
               '<section><h2>Visste du at</h2><div class="grid" id="visste"></div></section>'
               + ligaguide)
    gamle = re.search(r"<div><h3>Tidligere nyheter</h3>.*?</div>", les("innhold/klubben.html"), re.S)
    klubbhele = klubbside().replace(gamle[0] if gamle else "\0", "")
    skille = klubbhele.index('<section id="trygghet">')
    klubb_uten, trygghet = klubbhele[:skille], klubbhele[skille:].replace(' id="trygghet"', "")
    KD = data("KAMPER","site/kamper.json") + data("PAMELDTE","site/turnering.json") + data("TABELLER","site/tabeller.json") + f"const LIGAER={json.dumps(ligaer,ensure_ascii=False)};\nconst SESONG={HK.SESONG};\n" + data("KAMPDETALJER","site/kampdetaljer.json") + KAMPJS
    sider = {
      "index": (forside, KD),
      "liga": ('<section id="kamper"><h2>Liga</h2><p class="when" id="oppdatert"></p><div id="ligaer"></div></section>', KD),
      "bildegalleri": (les("innhold/bildegalleri.html"), ""),
      "arkiv": (arkivside(), ""),
      "nyheter": (f'<section><h2>Nyheter</h2>{katfilter(saker)}<div class="avis">{"".join(x[1] for x in saker) or "<p>Ingen nyheter er publisert ennå.</p>"}</div>{gamle[0] if gamle else ""}</section>', NYHETERJS),
      "ny-i-klubben": (les("innhold/nyiklubben.html"), ""),
      "prov-trening": ('<section><h2>Prøv en trening</h2>' + les("innhold/provtrening.html") + ("" if SKJEMA_URL else IKKE_KOBLET) + skjema_html("prove") + '</section>', ""),
      "quiz": (les("innhold/quiz.html"), les("innhold/quiz.js")),
      "foreldre": (les("innhold/foreldre.html"), ""),
      "kontakt": (f'<section><h2>Kontakt oss</h2>{"" if SKJEMA_URL else IKKE_KOBLET}{skjema_html(True)}</section>', ""),
      "turneringer": (les("innhold/turnering.html"), data("RESULTATER","site/resultater.json") + data("RESULTATER_TUR","site/resultater_turneringer.json") + data("RESULTATKONFIG","innhold/resultater.json") + les("innhold/resultater.js")), "ungdom": (les("innhold/ungdom.html"), ""), "ungdomsprogram": (les("innhold/ungdomsprogram.html"), ""), "spill": (les("innhold/spill.html").replace("<!--LOGO-->", les("innhold/bowlingspill-logo.svg")).replace("__SOKNAD__", skjema_html("ung")), les("innhold/spill.js")),
      "medlemskap": (les("innhold/medlem.html").replace("__VIPPS__", les("innhold/vipps.html")), ""), "sponsorer": (sponsorer_html(), ""),
      "klubben": (klubb_uten, ""),
      "trygghet": (trygghet, ""),
      "bli-med": ('<section><h2>Bli med</h2><p>Velg det som passer deg.</p>' + fliser([("ny-i-klubben","Ny i klubben","Første gang, utstyr og åpningstider"),
                  ("ungdom","Ungdom","Ungdomsidrett fra 6 til 18 år"),("medlemskap","Medlemskap og priser","Kontingent, månedskort og innmelding")]) + "</section>", ""),
    }
    sider["medlem"], sider["admin"] = ((k, "") for k in portalsider())
    return sider

def portal_js(url):
    return f"const SKJEMA_URL={json.dumps(url)};\n" + SKJEMAJS + "\n" + les("innhold/stat.js") + "\n" + les("innhold/portal.js")

# Vipps-knappen er en vanlig lenke til klubbens Vipps-QR-adresse, så den trenger ikke skript
VIPPSJS = ""

def meny_html():
    def lenke(k, t, kl=""):
        href = k if k.startswith("http") else adresse(k)
        return f'<a href="{href}"{kl}>{t}</a>'
    ut = []
    for a, b in MENY:
        if isinstance(b, list):
            # gruppenavnet er selv en lenke til oversiktssiden; «Oversikt» under gruppen blir dermed overflødig
            hoved = lenke(b[0][0], a, ' class="admin"' if a == "Admin" else "")
            under = "".join(lenke(k, t) for k, t in b if t != "Oversikt")
            if a == "Medlem": under += '<a href="ungdomsprogram.html">Ungdomsprogram</a><a href="admin.html" data-rolle="admin" hidden>Admin</a>' 
            skjult = ' hidden data-innlogget' if a == "Medlem" else ""
            if a == "Medlem": ut.append(lenke("medlem", "Logg inn", ' data-utlogget'))   # uten nedtrekk til man er logget inn
            ut.append(f'<div class="gruppe"{skjult}><div class="gtopp">{hoved}<button type="button" class="pil" aria-expanded="false" aria-label="Vis underpunkter for {a}"></button></div><div class="under">{under}</div></div>')
        else: ut.append(lenke(a, b))
    return "".join(ut)

def navjs(fil, forhånd=False):
    return f"const STI={json.dumps(stikart(),ensure_ascii=False)};\nconst FIL={json.dumps(fil)};\nconst FORHÅNDSVISNING={json.dumps(forhånd)};\nconst VEIVISER={les('innhold/veiviser.json')};\nconst SPOR_URL={json.dumps(SKJEMA_URL)};\n" + les("innhold/nav.js") + "\n" + les("innhold/spor.js")

def delingsbilder():
    """Valgfri innhold/delingsbilder.json: {"turneringer": "bilder/x.jpg", "nyheter": "bilder/y.jpg"}. Andre sider får hallbildet."""
    try: return json.loads(les("innhold/delingsbilder.json"))
    except (OSError, ValueError): return {}
STANDARDBILDE = "bilder/hall.jpg"

def abs_(url): return url if url.startswith("http") else NETTADRESSE + url.lstrip("/")

def hode(navn, tittel=None, beskrivelse=None, bilde=None, adresse=None):
    tittel = tittel or ("Solør Bowlingklubb" if navn in ("index", "404") else f'{dict(SIDER).get(navn, "Solør Bowlingklubb")} | Solør Bowlingklubb')
    beskrivelse = e(beskrivelse or BESKRIVELSE)
    bilde = bilde or delingsbilder().get(navn) or STANDARDBILDE
    if adresse is None and NETTADRESSE: adresse = NETTADRESSE + ("" if navn == "index" else f"{navn}.html")
    h = (f'<meta name="description" content="{beskrivelse}"><link rel="icon" href="bilder/ikon.png"><link rel="apple-touch-icon" href="bilder/ikon.png">'
         f'<meta property="og:site_name" content="Solør Bowlingklubb"><meta property="og:locale" content="nb_NO">'
         f'<meta property="og:title" content="{e(tittel)}"><meta property="og:description" content="{beskrivelse}"><meta property="og:type" content="{"article" if adresse and "/sak/" in adresse else "website"}">'
         f'<meta name="twitter:card" content="summary_large_image">')
    if NETTADRESSE:
        h += f'<meta property="og:image" content="{abs_(bilde)}"><meta name="twitter:image" content="{abs_(bilde)}">'
        if adresse: h += f'<meta property="og:url" content="{adresse}">'
    # 404 kan vises på en hvilken som helst adresse, så lenkene må ha et fast utgangspunkt
    if navn == "404": h = f'<base href="{NETTADRESSE or "/"}">' + h
    return h

def delingssider(saker):
    """En liten side per nyhet med egne delingsmerker (Facebook leser ikke #-delen av adressen og kjører ikke skript).
    Vanlige lesere sendes videre til saken på nyhetssiden."""
    os.makedirs("site/sak", exist_ok=True)
    for f in glob.glob("site/sak/*.html"): os.remove(f)
    for _, _, _, x in saker:
        if x["utkast"]: continue
        m = re.search(r'src="(bilder/[^"]+)"', x["bilde"] or "")
        bilde = m[1] if m else delingsbilder().get("nyheter") or STANDARDBILDE
        første = next((b for b in x["blokker"] if b.startswith("<p")), "")
        tekst = unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", første))).strip()
        besk = (tekst[:197].rsplit(" ", 1)[0] + "…") if len(tekst) > 200 else (tekst or BESKRIVELSE)
        adr = (NETTADRESSE + f"sak/{x['slug']}.html") if NETTADRESSE else None
        hode_ = hode("nyheter", x["tittel"] + " | Solør Bowlingklubb", besk, bilde, adr or "")
        hode_ = hode_.replace('href="bilder/', 'href="../bilder/')
        mål = f"../nyheter.html#sak-{x['slug']}"
        open(f"site/sak/{x['slug']}.html", "w", encoding="utf-8").write(
            f'<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0c1a23">'
            f'<title>{e(x["tittel"])} | Solør Bowlingklubb</title>{hode_}<script>location.replace({json.dumps(mål)})</script></head>'
            f'<body><p><a href="{mål}">{e(x["tittel"])}</a></p></body></html>')

def julehilsen():
    """Julehilsen øverst på forsiden. Tas ikke med i bygg etter 25. des 00:00 (Oslo); siden skjuler den også selv i nettleseren."""
    import datetime
    if datetime.datetime.utcnow() >= datetime.datetime(2026, 12, 24, 23, 0): return ""
    return les("innhold/julehilsen.html")

def nyttarshilsen():
    """Nyttårshilsen med raketter øverst på forsiden. Med i bygg til 1. jan 2027 kl. 15 (Oslo); siden viser den bare fra 28. des og skjuler den selv etterpå."""
    import datetime
    if datetime.datetime.utcnow() >= datetime.datetime(2027, 1, 1, 14, 0): return ""
    return les("innhold/nyttarshilsen.html")

def side(navn, kropp, hero, script, klubb_url=None, forhånd=False):
    klubbjs = data("KLUBB", "innhold/klubbinfo.json") + data("KLUBBDATA", "site/klubbdata.json") + data("TURNERINGER", "innhold/turneringer.json") + f"const PAMELDING={json.dumps(PAMELDING)};\n" + f"const KLUBB_URL={json.dumps(SKJEMA_URL if klubb_url is None else klubb_url)};\n" + les("innhold/klubbinfo.js")
    return fyll_klubbinfo(f'''<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0c1a23">
<title>{dict(SIDER).get(navn,"Fant ikke siden")} | Solør Bowlingklubb</title>{hode(navn)}<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@600;800&family=Merriweather:wght@400;700&family=Source+Sans+3:wght@400;600;700&display=swap">
<style>{les("innhold/stil.css")}</style></head><body>
<a class="hopp" href="#innhold">Hopp til innhold</a>
<header{" class=\"har-hero\"" if hero else ""}><div class="wrap"><nav aria-label="Hovedmeny"><a class="brand" href="index.html"><img src="bilder/logo.png" alt="Solør Bowlingklubb"></a><div class="meny"><button type="button" class="menyknapp" aria-expanded="false" aria-controls="menyliste">Meny</button><div class="menyliste" id="menyliste">{meny_html()}</div></div></nav></div>{hero}<div class="stripe"></div></header>{sponsorbaand() if hero else ""}
<main class="wrap" id="innhold" tabindex="-1"><nav class="sti" aria-label="Du er her" hidden></nav>{kropp}</main>{les("innhold/bunn.html")}
<script>{VIPPSJS}{FELLES}{script}\n{klubbjs}\n{les('innhold/galleri.js')}\n{navjs(navn, forhånd)}</script></body></html>''')

def rens_celle(c, rad, hode):
    c = str(c).replace("**", "").replace("\n", " ").strip()
    if "Klubb" in hode and "Navn" in hode and c == str(rad[hode.index("Navn")]).replace("**", ""):
        k = str(rad[hode.index("Klubb")]).strip()
        if k and c.endswith(k) and len(c) > len(k): c = c[:-len(k)].strip()
    return c

def _arkivfiler():
    ut = []
    for f in glob.glob("arkiv/*.json"):
        try: ut.append(json.load(open(f, encoding="utf-8")))
        except Exception: pass
    return ut

def mesterliste():
    """Mestere gjennom årene (innhold/mestere.json)."""
    try: m = json.loads(les("innhold/mestere.json"))
    except (OSError, ValueError): return ""
    ar = sorted(set(m["herrer"]) | set(m["damer"]), reverse=True)
    rader = "".join(f'<tr><th scope="row">{e(a)}</th><td>{e(m["herrer"].get(a, "–"))}</td><td>{e(m["damer"].get(a, "–"))}</td></tr>' for a in ar)
    return ('<details class="card arkiv" open><summary><strong>Solør Open: mestere gjennom årene</strong></summary>'
            '<div class="rtab"><table class="mestere"><thead><tr><th scope="col">År</th><th scope="col">Herrer</th><th scope="col">Damer</th></tr></thead>'
            f'<tbody>{rader}</tbody></table></div>'
            '<p class="when">Turneringen ble spilt som Flisa Open i 2009 og 2010, og har hett Solør Open siden 2010. Turneringen ble ikke arrangert i 2018 og 2021.</p></details>')

def arkivside():
    """Arkiv: sluttresultater fra tidligere turneringer (arkiv/*.json, skrevet av lag_arkiv.py)."""
    utg = []
    for a in sorted(_arkivfiler(), key=lambda x: x["dato"], reverse=True):
        pall = ""
        for r in a["rapporter"]:
            if not re.search(r"singel|doub|dobb|^finale|klubbmester", r["tittel"], re.I): continue
            for t in r["tabeller"]:
                if re.search(r"alle|early", t["overskrift"], re.I): continue
                h = t["hode"]; ni = h.index("Navn") if "Navn" in h else 0; ki = h.index("Klubb") if "Klubb" in h else -1; ti = h.index("Total") if "Total" in h else -1
                vinner = next((x for x in t["rader"] if str(x[0]).strip() == "1"), None)
                if vinner:
                    nm = e(re.sub(r"\s*\(UF\)", "", vinner[ni])); kl = vinner[ki] if ki >= 0 else ""
                    if kl and nm.endswith(e(kl)): nm = nm[:-len(e(kl))].strip()
                    pall += f"<li><strong>{e((r['tittel'].replace('Double','') + ' ' + t['overskrift'].replace('Dobbel','')).strip() if re.search('doub|dobb', r['tittel'], re.I) is None else 'Dobbel')}:</strong> {nm}" + (f" <span class=\"when\">· {e(kl)}</span>" if kl else "") + (f" <span class=\"when\">· {e(vinner[ti])}</span>" if ti >= 0 else "") + "</li>"
        tabeller = ""
        for r in a["rapporter"]:
            for t in r["tabeller"]:
                tabeller += f"<h4>{e(r['tittel'])}: {e(t['overskrift'])}</h4><div class=\"rtab\"><table><thead><tr>" + "".join(f"<th scope=\"col\">{e(x)}</th>" for x in t["hode"]) + "</tr></thead><tbody>" + "".join((f"<tr class=\"skille\"><td colspan=\"{len(t['hode'])}\">{e(x[1])}</td></tr>" if x[0] == "#skille" else "<tr>" + "".join(f"<td>{e(rens_celle(c, x, t['hode']))}</td>" for c in x) + "</tr>") for x in t["rader"]) + "</tbody></table></div>"
        dato = a.get("dato_tekst") or dt.date.fromisoformat(a["dato"]).strftime("%d.%m.%Y").lstrip("0")
        utg.append((a["slug"], f"<details class=\"card arkiv\"><summary><strong>{e(a['navn'])}</strong> <span class=\"when\">{dato}</span></summary>" + (f"<h3>Vinnere</h3><ul class=\"vinnere\">{pall}</ul>" if pall else "") + f"<h3>Resultater</h3>{tabeller}" + (f"<p><a href=\"{e(a['lenke'])}\">Turneringen på BowlingRes</a></p>" if a.get("lenke") else "") + "</details>"))
    tom = "<p>Arkivet fylles på når en turnering er ferdig.</p>"
    def gruppe(m): return "".join(h for sl, h in utg if re.search(m, sl))
    ss = gruppe(r"sesongstart"); so = gruppe(r"solor-open|solr-open"); rest = "".join(h for sl, h in utg if not re.search(r"sesongstart|solor-open|solr-open", sl))
    def blokk(tittel, beskr, innhold_): return f'<section class="arkivgruppe hovedturnering"><h3>{tittel} <span class="merke">Hovedturnering</span></h3><p>{beskr}</p>{innhold_}</section>'
    ut = '<section><h2>Arkiv</h2><p>Sluttresultater fra turneringer arrangert av Solør Bowlingklubb. Sesongstarten og Solør Open er klubbens to hovedturneringer.</p>'
    ut += blokk("Sesongstarten", "Åpner sesongen hver høst.", ss or "<p>Resultatene legges inn når turneringen er ferdig.</p>")
    ut += blokk("Solør Open", "Spilles i desember.", mesterliste() + (so or "<p>Resultatene legges inn når turneringen er ferdig.</p>"))
    if rest: ut += f'<section class="arkivgruppe"><h3>Andre turneringer</h3>{rest}</section>'
    return ut + '<p><a href="turneringer.html">Til turneringer</a></p></section>'

def storskjerm():
    """Egen side for TV i hallen: roterer mellom kvalifisering og lister. Bruker samme resultatkode som turneringssiden."""
    js = data("RESULTATER","site/resultater.json") + data("RESULTATKONFIG","innhold/resultater.json") + data("TURNERINGER","innhold/turneringer.json") + les("innhold/resultater.js") + "\n" + les("innhold/storskjerm.js")
    html = f'''<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0c1a23"><meta name="robots" content="noindex">
<title>Live resultater | Solør Bowlingklubb</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@600;800&family=Source+Sans+3:wght@400;600;700&display=swap">
<style>{les("innhold/stil.css")}\n{les("innhold/storskjerm.css")}</style></head><body class="tv">
<header class="tvtopp"><img src="bilder/logo.png" alt="Solør Bowlingklubb"><h1 id="tv-tittel">Live resultater</h1><div id="tv-spons" class="tvspons"></div><p id="tv-info" class="tvinfo"></p></header>
<main id="tv-sak"></main><footer class="tvbunn"><div id="tv-prikker"></div><span>solorbk.no</span></footer>
<div id="resultater" class="tvkilde" hidden></div><script>{js}</script></body></html>'''
    open("site/storskjerm.html","w",encoding="utf-8").write(html)

def bygg():
    google_skript()
    hero = les("innhold/hero.html").replace('href="#ungdom"','href="ungdom.html"'); hero = nyttarshilsen() + julehilsen() + hero
    sider = innhold(False)
    for navn,(kropp,js) in sider.items():
        if navn in ("kontakt", "prov-trening"): js = f"const SKJEMA_URL={json.dumps(SKJEMA_URL)};\n" + SKJEMAJS
        if navn in ("spill", "ungdomsprogram"): js = f"const SKJEMA_URL={json.dumps(SKJEMA_URL)};\n" + SKJEMAJS.replace("varsel('Skjemaet er sendt','Takk! Klubben har fått det.');","") + "\n" + js + "\n" + les("innhold/program.js")
        if navn in ("medlem","admin"):
            # skriptet forventer begge sidene; den andre ligger skjult og uten innhold
            annen = sider["admin" if navn == "medlem" else "medlem"][0]
            kropp, js = kropp + f"<div hidden>{annen}</div>", data("TERMINLISTE","site/terminliste.json") + ((data("KAMPER","site/kamper.json") + f"const LIGAER={json.dumps([[i, n, HK.AVDELING[i]] for i, n in HK.LIGAER.items()],ensure_ascii=False)};\n") if navn in ("admin","medlem") else "") + portal_js(SKJEMA_URL)
        open(f"site/{navn}.html","w",encoding="utf-8").write(side(navn, kropp, hero if navn=="index" else "", js))
    storskjerm()
    delingssider(nyheter(False))
    ikke = '<section><h2>Fant ikke siden</h2><p>Siden finnes ikke eller er flyttet.</p><p><a class="btn" href="index.html">Til forsiden</a></p></section>'
    open("site/404.html","w",encoding="utf-8").write(side("404", ikke, "", ""))

def forhåndsvis():
    """Alle sider i én fil, med utkast, for å se på uten å publisere."""
    global SKJEMA_URL
    SKJEMA_URL = ""        # forhåndsvisningen bruker alltid demo-tjenesten, aldri den ekte Google-adressen
    sider = innhold(True); hero = les("innhold/hero.html").replace('href="#ungdom"','href="ungdom.html"'); hero = nyttarshilsen() + julehilsen() + hero
    kropp = "".join(f'<div data-side="{n}">{k}</div>' for n,(k,_) in sider.items())
    url = SKJEMA_URL or "demo:"
    js = "".join(dict.fromkeys(s for n,(_,s) in sider.items())) + data("TERMINLISTE","site/terminliste.json") + portal_js(url)
    if not SKJEMA_URL:
        # demo med oppdiktede dokumenter og lokale data fra mappen privat/ (publiseres aldri)
        medl = [l.split(",") for l in les("privat/medlemmer.csv").strip().split("\n")[1:]]
        snitt = json.loads(les("privat/snitt.json"))
        ranking = json.loads(les("privat/ranking.json")) if os.path.exists("privat/ranking.json") else {"dato": "", "spillere": []}
        frø = {"Ranking": [[s["id"], s["navn"], s["rang"], s["endring"], s["poeng"], ranking["dato"]] for s in ranking["spillere"]], "Medlemmer": medl, "Snitt": [[s["id"], s["navn"], s["serier"], s["snitt"], snitt["oppdatert"]] for s in snitt["spillere"]]}
        import random
        rnd = random.Random(7); sp = [s for s in snitt["spillere"] if s["serier"] >= 20][:9]
        serier = []
        for i in range(1, 13):
            dato = f"2026-{10 + (i > 8):02d}-{(i * 2) % 27 + 1:02d}"; tid = "11:00" if i % 5 else "20:30"; vink = rnd.choice("SSTU")
            lag = rnd.sample(sp, 6); sums = []
            rader = []
            for s in lag:
                mu = float(s["snitt"].replace(",", ".")); g = [max(120, min(300, int(rnd.gauss(mu, 22)))) for _ in range(3)]
                rader.append([str(1000 + i), dato, tid, "Eliteserien herrer", i, "Drammen Tigers" if i % 2 else "Trondheim", vink, 0, s["id"], s["navn"], ",".join(map(str, g)), sum(g), "h" if i % 2 else "b"])
            mb = max(sum(r[10] if False else int(x) for x in r[10].split(",")) for r in rader) - 15
            for r in rader: r[7] = mb
            serier += rader
        frø["Serier"] = serier
        reg, hist = [], []
        for s in sp:
            mu = float(s["snitt"].replace(",", "."))
            for aar in range(2008, 2027):
                for j in range(1, 5):
                    ser = 3 if j % 2 else 6
                    typ = "NBF liga" if j % 2 else "Standard"
                    reg.append([s["id"], aar, f"{aar}-{aar+1}", f"'{aar}-{9 + j % 4:02d}-{j * 3 % 27 + 1:02d}", "Eliteserien runde %d" % j if j % 2 else "5'er cup %d" % j,
                                "Bowlinghalle", typ, "" if j % 2 else rnd.randint(1, 8), int(mu * ser + rnd.randint(-40, 40)), ser, f"'{mu:.2f}"])
            r0 = int(next((x["rang"] for x in ranking["spillere"] if x["id"] == s["id"] and x["rang"]), 60))
            for w in range(6):
                hist.append([f"'2026-11-{2 + w * 7:02d}" if w < 5 else "'2026-12-07", s["id"], max(1, r0 + rnd.randint(-8, 8)), "'0"])
        frø["Registreringer"] = reg; frø["Rankhist"] = hist
        demo = (les("demo.js").replace("__SKRIPT__", json.dumps(les("google-skjema.gs")))
                .replace("__FRO__", json.dumps(frø, ensure_ascii=False)).replace("<", chr(92)+"u003c"))
        # "<" er byttet ut over bare inne i tekststrenger i demo.js
        js = demo + js
        kropp = kropp.replace(IKKE_KOBLET, "<p><strong>Demo:</strong> medlemskode «medlem», UK-kode «uk», styrekode «styre». Ingenting lagres.</p>")
    h = side("index", kropp, hero, js, url, True).replace('.hero{', '.toppbilde[hidden],.omraade[hidden]{display:none}.hero{',1)
    navnene = "|".join(n for n,_ in SIDER)
    h = re.sub(rf'href="({navnene})\.html(?:#([\w/-]+))?"', lambda m: f'href="#{m[1]}' + (f'/{m[2]}' if m[2] else "") + '"', h)
    # bilder/-adresser i HTML gjøres om til data-adresser. Adresser i data (TURNERINGER og demo-skjemaet) beholdes, siden adminskjemaet sender dem tilbake
    def inn(m):
        fil = m[2]
        if not os.path.exists("site/bilder/" + fil): return m[0]
        t = "png" if fil.endswith(".png") else "jpeg"
        return m[1] + f"data:image/{t};base64," + base64.b64encode(open("site/bilder/" + fil, "rb").read()).decode()
    h = re.sub(r"((?:src|href|content|poster)=[\"']|url\([\"']?)bilder/([A-Za-z0-9_.\-]+)", inn, h)
    open("Solor BK forhandsvisning.html","w",encoding="utf-8").write(h)

if __name__ == "__main__":
    bygg()
    if "--forhandsvis" in sys.argv: forhåndsvis()
