from backend.evidence.quote_review import locate_quote


def test_hyphenation_match_is_not_promoted_to_verbatim_or_verified():
    r=locate_quote('SYNTHETIC vaccination statement', ['SYNTHETIC vacci-\nnation statement'],1)
    assert r['location_status']=='cited_page_normalized'
    assert r['verification_status']=='unverified'
    assert r['verbatim_match'] is False
    assert r['located_pages']==[1]


def test_ellipsis_fragments_are_ordered_and_explicitly_discontinuous():
    r=locate_quote('SYNTHETIC alpha ... gamma',['SYNTHETIC alpha omitted words gamma'],1)
    assert r['location_status']=='cited_page_discontinuous'
    assert r['discontinuous_quote'] is True
    assert locate_quote('gamma ... alpha',['alpha gamma'],1)['location_status']=='not_located'


def test_next_page_match_never_silently_changes_cited_page():
    r=locate_quote('SYNTHETIC alpha',['unrelated','SYNTHETIC alpha'],1)
    assert r['location_status']=='adjacent_page_only'
    assert r['original_page']==1 and r['located_pages']==[2]
    assert r['requires_locator_review'] is True


def test_cross_page_fragment_records_both_pages():
    r=locate_quote('alpha ... omega',['alpha first page','second page omega'],1)
    assert r['location_status']=='spans_cited_and_next_page'
    assert r['located_pages']==[1,2]
    assert r['verbatim_match'] is False


def test_other_page_and_absent_quote_remain_review_issues():
    assert locate_quote('SYNTHETIC',['one','two','SYNTHETIC'],1)['location_status']=='other_page'
    assert locate_quote('absent',['one','two'],1)['location_status']=='not_located'


def test_cli_error_does_not_echo_source_content(tmp_path):
    import subprocess
    import sys
    audit = tmp_path / 'audit.json'
    audit.write_text('PRIVATE_SOURCE_MARKER malformed input')
    result = subprocess.run([sys.executable, '-m', 'scripts.investigate_citations', '--audit', str(audit), '--pack', str(tmp_path), '--output', 'data/processed/test-error.json'], capture_output=True, text=True)
    assert result.returncode != 0
    assert 'PRIVATE_SOURCE_MARKER' not in result.stdout + result.stderr
    assert 'LOCAL_INVESTIGATION_FAILED' in result.stderr


def test_extractor_diagnostics_are_suppressed(monkeypatch, tmp_path, capsys):
    import sys
    import logging
    import pytest
    from scripts import investigate_citations as cli
    audit = tmp_path / 'audit.json'
    audit.write_text('{}')
    def malformed(*args):
        print('PRIVATE_PDF_MARKER', file=sys.stderr)
        print('PRIVATE_PDF_MARKER')
        logging.warning('PRIVATE_PDF_MARKER')
        raise ValueError('PRIVATE_PDF_MARKER')
    monkeypatch.setattr(cli, 'investigate', malformed)
    monkeypatch.setattr(sys, 'argv', ['investigate', '--audit', str(audit), '--pack', str(tmp_path), '--output', 'data/processed/test-error.json'])
    with pytest.raises(SystemExit) as error:
        cli.main()
    assert error.value.code == 2
    captured = capsys.readouterr()
    assert 'PRIVATE_PDF_MARKER' not in captured.out + captured.err
    assert 'LOCAL_INVESTIGATION_FAILED' in captured.err
