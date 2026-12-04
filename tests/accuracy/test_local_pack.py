"""Opt-in regression against ignored originals; CI never receives restricted files."""
from pathlib import Path
import re
import pytest
from scripts.validate_contracts import ROOT

PACK=ROOT/'data/raw/uploaded-pack'
pytestmark=pytest.mark.skipif(not (PACK/'02_Cantonal_table.xlsx').is_file(),
                            reason='Restricted local pack is not bundled in Git/CI')


def test_actual_six_file_inventory_is_present_and_hashable():
    from backend.ingestion.pack_metadata import inspect_pack_metadata
    result=inspect_pack_metadata(PACK/'04_Sources_metadata.xlsx',PACK)
    assert result['availability']['available_count']==6
    assert result['availability']['missing_source_ids']==[]
    assert {r['source_id'] for r in result['source_records']}=={'D01','D02','D03','D04','D05','T01'}
    assert all(re.fullmatch('[0-9a-f]{64}',f['checksum_sha256']) for f in result['availability']['files'])


def test_actual_cantonal_matrix_has_all_unique_pairs_but_no_verification():
    from backend.ingestion.cantonal import inspect_workbook
    report=inspect_workbook(PACK/'02_Cantonal_table.xlsx')
    rows=report['normalized_rules']
    expected_cantons=set('AG AI AR BE BL BS FR GE GL GR JU LU NE NW OW SG SH SO SZ TG TI UR VD VS ZG ZH'.split())
    expected_vaccines={'influenza','covid_19','tbe','herpes_zoster','dtp_polio_booster','pneumococcal','meningococcal','rsv'}
    assert len(rows)==208
    assert {(r['canton'],r['vaccine_category']) for r in rows}=={(c,v) for c in expected_cantons for v in expected_vaccines}
    assert report['coverage']['missing']==[]
    assert report['coverage']['verified_count']==0
    assert all(r['permission']=='unknown' and r['verification_status']=='unverified' for r in rows)
