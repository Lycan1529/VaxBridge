"""Locate quotes without confusing typography/omissions with verbatim evidence."""
import re
import unicodedata


def normalized(text):
    text=unicodedata.normalize('NFKC',text).replace('\u00ad','')
    text=re.sub(r'[-‐‑]\s*\n\s*','',text)
    return re.sub(r'\s+',' ',text).strip().casefold()


def _ordered(fragments,text):
    spans=[];position=0
    for fragment in fragments:
        start=text.find(fragment,position)
        if start<0:return None
        spans.append([start,start+len(fragment)]);position=start+len(fragment)
    return spans


def locate_quote(quote,pages,cited_page):
    base={'original_page':cited_page,'located_pages':[],'location_status':'not_located',
          'verbatim_match':False,'discontinuous_quote':False,'requires_locator_review':True,
          'verification_status':'unverified','qualified_review_status':'pending'}
    if not isinstance(quote,str) or not quote.strip() or type(cited_page) is not int or not 1<=cited_page<=len(pages):return base
    discontinuous=bool(re.search(r'\.{3}|…',quote))
    fragments=[normalized(f) for f in re.split(r'\.{3}|…',quote) if normalized(f)]
    if not fragments:return base
    base['discontinuous_quote']=discontinuous
    original=pages[cited_page-1]
    if not discontinuous and quote in original:
        return {**base,'location_status':'cited_page_exact','located_pages':[cited_page],
                'verbatim_match':True,'requires_locator_review':False}
    first=normalized(original)
    if _ordered(fragments,first) is not None:
        return {**base,'location_status':'cited_page_discontinuous' if discontinuous else 'cited_page_normalized',
                'located_pages':[cited_page],'requires_locator_review':False}
    if cited_page<len(pages):
        second=normalized(pages[cited_page]);boundary=len(first)+1
        spans=_ordered(fragments,first+' '+second)
        if spans is not None:
            where=[cited_page+1] if spans[0][0]>=boundary else [cited_page,cited_page+1]
            return {**base,'location_status':'adjacent_page_only' if len(where)==1 else 'spans_cited_and_next_page',
                    'located_pages':where,'normalized_fragment_spans':spans}
    elsewhere=[n for n,p in enumerate(pages,1) if n not in (cited_page,cited_page+1) and _ordered(fragments,normalized(p)) is not None]
    if elsewhere:return {**base,'location_status':'other_page','located_pages':elsewhere}
    return base
