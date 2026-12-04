"""PDF layout text extraction; manual verification is always required."""
from hashlib import sha256
from pathlib import Path
import warnings
from pypdf import PdfReader


def extract_pdf(path, metadata):
    passages, issues = [], []
    try:
        # Warnings can contain extracted values; keep diagnostics as codes only.
        with warnings.catch_warnings():
            warnings.simplefilter('ignore')
            reader=PdfReader(Path(path),strict=True)
            if reader.is_encrypted:
                return {'passages':[], 'issues':[{'code':'encrypted_pdf'}]}
            for number,page in enumerate(reader.pages,1):
                try:
                    text=(page.extract_text(extraction_mode='layout') or '') if '/Contents' in page else ''
                    issues.append({'code':'layout_requires_review','page':number})
                    if not text.strip(): issues.append({'code':'empty_page','page':number})
                    passages.append({'passage_id':f"{metadata['source_id']}:p{number}:{sha256(text.encode()).hexdigest()[:16]}",
                        'source_id':metadata['source_id'], 'page':number, 'text':text,
                        'metadata':dict(metadata), 'verification_status':'unverified',
                        'manual_review_required':True, 'table_structure':'layout_text_only'})
                except Exception:
                    issues.append({'code':'page_extraction_failed','page':number})
    except Exception:
        issues.append({'code':'pdf_extraction_failed'})
    return {'passages':passages,'issues':issues}
