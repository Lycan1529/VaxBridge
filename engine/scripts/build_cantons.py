"""Convert the GSK data pack's 02_Cantonal_table.xlsx into data/cantons.json.

Usage:  python3 scripts/build_cantons.py path/to/02_Cantonal_table.xlsx
Re-run whenever the cantonal table changes. Nothing is edited by hand.
"""
import json
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent

# Column "Vaccine" in the table -> stable vaccine id used everywhere in the app
VACCINE_IDS = {
    "Influenza": "influenza",
    "COVID-19": "covid19",
    "TBE (FSME)": "tbe",
    "Herpes zoster (shingles)": "zoster",
    "Diphtheria-tetanus-pertussis booster (± polio)": "dtp",
    "Pneumococcal": "pneumo",
    "Meningococcal": "meningo",
    "RSV": "rsv",
}
STATUS = {
    "Allowed": "allowed",
    "Not in cantonal list": "not_allowed",
    "Follow-up doses only": "followup_only",
}


def main(xlsx_path):
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)

    cantons = {}
    for row in list(wb["Cantons"].iter_rows(values_only=True))[1:]:
        code, name, cond, src, url, date, check, status = row[:8]
        if not code:
            continue
        cantons[code] = {
            "name": name,
            "generalConditions": cond,
            "source": {"title": src, "url": url, "date": date},
            "secondCheck": check,
            "confidence": status,
            "vaccines": {},
        }

    for row in list(wb["Rules"].iter_rows(values_only=True))[1:]:
        key, code, _name, vaccine, may, min_age, presc, note, ps, status, src, url, date = row[:13]
        if not code:
            continue
        vid = VACCINE_IDS[vaccine]
        cantons[code]["vaccines"][vid] = {
            "status": STATUS[may],
            "minAge": int(min_age) if min_age else None,
            "prescriptionNeeded": presc,
            "note": note,
            "pharmaSuisse": STATUS.get(ps, ps),
            "confidence": status,
            "source": {"title": src, "url": url, "date": date, "docId": "T01", "row": key},
        }

    national = []
    for row in list(wb["National_2027"].iter_rows(values_only=True))[1:]:
        if row[0]:
            national.append({"topic": row[0], "rule": row[1], "source": row[2]})

    out = {
        "meta": {
            "sourceFile": "02_Cantonal_table.xlsx",
            "freezeDate": "2026-12-02",
            "rule": "Where cantonal text and pharmaSuisse differ, the cantonal text is used.",
        },
        "cantons": cantons,
        "national2027": national,
    }
    (ROOT / "data" / "cantons.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    n = sum(len(c["vaccines"]) for c in cantons.values())
    print(f"Wrote data/cantons.json: {len(cantons)} cantons, {n} canton x vaccine rules")


if __name__ == "__main__":
    main(sys.argv[1])
