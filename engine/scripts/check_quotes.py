"""Check that every citation quote in data/rules.json appears on the cited page of the official PDF.

Usage:  python3 scripts/check_quotes.py <folder with the data pack PDFs>
Quotes may contain '...' for skipped words; each fragment must appear, in order, on the cited page
(or the next page, for tables that run over a page break). Whitespace and hyphenation are ignored.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = {  # doc id -> substring of the PDF file name in the data pack
    "D01": "Schweizerischer_Impfplan",
    "D02": "KLV_Art12a_Referenzdokument",
    "D03": "Kommentar_KLV",
    "D05": "RSV_Impfempfehlung",
}


def page_text(pdf, page):
    out = subprocess.run(["pdftotext", "-f", str(page), "-l", str(page), str(pdf), "-"], capture_output=True, text=True).stdout
    out = out.replace("­", "").replace("­", "")
    out = re.sub(r"-\s*\n\s*", "", out)          # join hyphenated line breaks
    return re.sub(r"\s+", " ", out).lower()


def norm(s):
    return re.sub(r"\s+", " ", s.replace("­", "")).strip().lower()


def main(folder):
    rules = json.loads((ROOT / "data" / "rules.json").read_text(encoding="utf-8"))
    pdfs = {d: next(Path(folder).glob(f"*{name}*.pdf")) for d, name in FILES.items()}
    ok = bad = 0
    for cid, c in rules["citations"].items():
        if c["doc"] not in pdfs:
            continue
        texts = page_text(pdfs[c["doc"]], c["page"]) + " " + page_text(pdfs[c["doc"]], c["page"] + 1)
        frags = [norm(f) for f in c["quote"].split("...") if norm(f)]
        pos, found = 0, True
        for f in frags:
            i = texts.find(f, pos)
            if i < 0:
                found = False
                break
            pos = i + len(f)
        if found:
            ok += 1
        else:
            bad += 1
            print(f"NOT FOUND  {cid}  ({c['doc']} p.{c['page']}): {c['quote']}")
    print(f"Quotes verified against the PDFs: {ok}/{ok + bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1])
