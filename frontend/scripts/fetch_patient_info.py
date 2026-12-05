#!/usr/bin/env python3
"""Fetch the patient explainer texts (disease + known side effects) from Infovac, word for word.

    python3 scripts/fetch_patient_info.py            # writes src/features/explainer/patient-info.generated.json

Why a build step and not a committed file: Infovac's legal notice (https://www.infovac.ch/de/erwahnungen-von-rechten)
says every reproduction or distribution needs the rights holder's prior consent. So the text is not stored in the
repository. It is fetched onto the machine that builds the demo, and the app shows only links when it is missing.

Rules (nothing is written, summarised or translated by us):
- per vaccine, the Infovac disease page(s) in DE, FR and IT (Infovac has no English pages);
- "disease" = every paragraph of the article before its first vaccine section;
- "side effects" = the article's section on known side effects (RSV: the one for older adults and risk groups);
- photo credits, the page's own navigation line and source/documentation lists are left out;
- every paragraph is checked to occur verbatim in the page text before it is saved; the page's
  "last modified" date and the retrieval date are saved with it.
Uses only the Python standard library. Sends no data about anyone: plain GET requests for public pages.
"""
import datetime
import html
import json
import re
import sys
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

BASE = "https://www.infovac.ch"
OUT = Path(__file__).resolve().parent.parent / "src" / "features" / "explainer" / "patient-info.generated.json"
# engine vaccine id -> Infovac German page slugs (dT/dTpa covers three diseases)
PAGES = {
    "influenza": ["grippe"],
    "covid19": ["coronavirus-covid-19"],
    "tbe": ["zeckenencephalitis-fsme"],
    "zoster": ["guertelrose-herpes-zoster"],
    "dtp": ["tetanus", "diphtherie", "keuchhusten-pertussis"],
    "pneumo": ["pneumokokken"],
    "meningo": ["meningokokken"],
    "rsv": ["respiratorisches-synzytial-virus-rsv"],
}
SIDE = re.compile(r"nebenwirkung|unerwünschte|effets? (indésirables|secondaires)|effetti (collaterali|indesiderati)", re.I)
VACCINE_SECTION = re.compile(r"impf|vaccin|immuni|säuglingsschutz", re.I)
STOP = re.compile(r"^(dokumentation|documentation|documentazione|quelle\s*:|source\s*:|fonte\s*:|weitere informationen|pour en savoir plus|per sap+erne di pi)", re.I)
# the page's tab bar ("… Empfehlungen Wirksamkeit Nebenwirkungen Dokumentation"): skipped at the top, ends the part elsewhere
TABS = re.compile(r"(empfehlungen|recommandations|raccomandazioni).*(nebenwirkungen|effets secondaires|effetti collaterali)", re.I)
SKIP = re.compile(r"^(foto|photo|image|immagine|licen[cz]e)\b", re.I)
BLOCK = ("p", "li", "h1", "h2", "h3", "h4", "h5", "tr", "div")


class Article(HTMLParser):
    """Collects (kind, text) blocks of the article body: kind is h (heading), li (list item), td (table) or p."""

    def __init__(self):
        super().__init__()
        self.items, self.cur, self.skip, self.inside, self.depth, self.table = [], None, 0, False, 0, 0

    def flush(self):
        if self.cur is not None:
            text = re.sub(r"\s+", " ", self.cur[1]).strip()
            if text:
                self.items.append((self.cur[0], text))
        self.cur = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("script", "style"):
            self.skip += 1
        if tag == "div" and "com-content-article__body" in (attrs.get("class") or ""):
            self.inside, self.depth = True, 0
        if not self.inside:
            return
        if tag == "div":
            self.depth += 1
        if tag == "table":
            self.table += 1
        if tag in BLOCK or tag == "br":
            self.flush()
            kind = "h" if tag.startswith("h") and len(tag) == 2 else "li" if tag == "li" else "td" if self.table else "p"
            self.cur = [kind, ""]

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip -= 1
        if not self.inside:
            return
        if tag == "table":
            self.table -= 1
        if tag in BLOCK:
            self.flush()
        if tag == "div":
            self.depth -= 1
            if self.depth == 0:
                self.flush()
                self.inside = False

    def handle_data(self, data):
        if self.skip or not self.inside:
            return
        if self.cur is None:
            self.cur = ["td" if self.table else "p", ""]
        self.cur[1] += data


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "vaccine-navigator-prototype"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", errors="replace")


def keep(items):
    out = []
    for kind, text in items:
        if STOP.match(text) or (TABS.search(text) and out):
            break
        if kind == "td" or SKIP.match(text) or TABS.search(text):
            continue
        out.append({"text": text, "list": kind == "li"})
    return out


def read_page(url):
    src = get(url)
    article = Article()
    article.feed(src)
    article.flush()
    sections = [{"h": None, "items": []}]
    for kind, text in article.items:
        if kind == "h":
            sections.append({"h": text, "items": []})
        else:
            sections[-1]["items"].append((kind, text))
    first_vaccine = next((i for i, s in enumerate(sections) if i and s["h"] and VACCINE_SECTION.search(s["h"])), len(sections))
    disease = keep([item for s in sections[:first_vaccine] for item in s["items"]])
    side_sections = [s for s in sections if s["h"] and SIDE.search(s["h"])]
    side = side_sections[-1] if side_sections else None  # RSV: the last one is about older adults / risk groups
    title = html.unescape(re.search(r"<title>(.*?)</title>", src, re.S).group(1).strip())
    # the page's own "Zuletzt aktualisiert / Mis à jour / Ultimo aggiornamento" date
    modified = re.findall(r'<dd class="modified">\s*<span[^>]*></span>\s*<time datetime="(\d{4}-\d{2}-\d{2})', src)
    # verbatim check against the visible page text
    # (spacing ignored: inline tags such as <strong> split words differently in the raw HTML)
    squash = lambda t: re.sub(r"\s+", "", t)
    page_text = squash(html.unescape(re.sub(r"<[^>]+>", "", src)))
    for p in disease + (keep(side["items"]) if side else []):
        if squash(p["text"]) not in page_text:
            raise SystemExit(f"Not verbatim on {url}: {p['text'][:80]}")
    return {
        "url": url,
        "title": title,
        "modified": modified[0][:10] if modified else None,
        "disease": disease,
        "sideHeading": side["h"] if side else None,
        "sideEffects": keep(side["items"]) if side else [],
    }, src


def main():
    today = datetime.date.today().isoformat()
    result = {"source": "Infovac – Universität Genf (www.infovac.ch)", "retrieved": today,
              "notice": "© Infovac – Universität Genf. Fetched at build time, not stored in the repository.", "vaccines": {}}
    for vaccine, slugs in PAGES.items():
        pages = []
        for slug in slugs:
            de, src = read_page(f"{BASE}/de/impfunge/nach-krankheiten-geordnet/{slug}")
            entry = {"de": de}
            for lang, label in (("fr", "French"), ("it", "Italian")):
                m = re.search(rf'aria-label="{label} \({lang.upper()}\)" href="(/{lang}/[^"]+)"', src)
                if m:
                    entry[lang], _ = read_page(BASE + m.group(1))
            pages.append(entry)
            print(f"{vaccine:10} {slug:40} " + " ".join(f"{l}:{len(p['disease'])}+{len(p['sideEffects'])}" for l, p in entry.items()))
        result["vaccines"][vaccine] = pages
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"written {OUT} (retrieved {today})")


if __name__ == "__main__":
    sys.exit(main())
