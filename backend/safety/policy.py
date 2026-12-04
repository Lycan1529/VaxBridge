"""Missing information policy; never diagnoses or invents a referral."""
from backend.rules.history import history_gaps


def information_gaps(context):
    gaps=[field for field in ('age_years','canton','pregnancy','risk_factors')
          if context[field]['state']!='known']
    return sorted(set(gaps+history_gaps(context)))


def dimension_gaps(gaps, dimension):
    # Canton is needed for administration/order, not a substitute for federal coverage.
    return [gap for gap in gaps if gap!='canton' or dimension=='cantonal']
