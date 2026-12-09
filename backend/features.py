import math, re, json, sqlite3
from utils.constant import LENDER_DATA

def number(v, low=0, high=1e10):
    if isinstance(v,bool): raise ValueError('Invalid number')
    x=float(v)
    if not math.isfinite(x) or not low<=x<=high: raise ValueError('Number outside allowed range')
    return x

def emi(p):
    amount=number(p.get('amount'),1); rate=number(p.get('rate'),0,50); years=number(p.get('years'),1,30)
    months=round(years*12); grace=number(p.get('grace',0),0,120)
    balance=amount*(1+rate/1200*grace); r=rate/1200
    monthly=balance/months if not r else balance*r/(1-(1+r)**(-months))
    return dict(emi=round(monthly,2),total=round(monthly*months,2),interest=round(monthly*months-amount,2),balance=round(balance,2))

def screen(p):
    destination=str(p.get('destination_country','')).strip().casefold(); origin=str(p.get('origin_country','')).strip().casefold()
    results=[]
    for row in LENDER_DATA:
        reasons=[]; mismatch=False
        countries=str(row.get('university_country','')).casefold()
        if destination and countries!='any' and destination not in re.split(r'[,/;]\s*',countries):
            reasons.append('Destination not explicitly listed in historical record'); mismatch=True
        if p.get('collateral')=='no' and row.get('collateral_required') and not row.get('non_collateral_option'):
            reasons.append('Historical record requires collateral'); mismatch=True
        if row.get('us_cosigner_required') and p.get('us_cosigner')=='no':
            reasons.append('Historical record requires US co-signer'); mismatch=True
        if origin and origin not in str(row.get('country','')).casefold(): reasons.append('Verify applicant residency rules')
        if p.get('currency')!=row.get('currency'): reasons.append('Different currency; amount not compared')
        else:
            try:
                limit=float(re.search(r'\d[\d,]*(?:\.\d+)?',str(row['maximum_amount'])).group().replace(',',''))
                if number(p.get('loan_amount_needed'),1)>limit: mismatch=True; reasons.append('Above historical maximum')
            except (ValueError,TypeError,AttributeError,KeyError): reasons.append('Amount limit unknown')
        if p.get('admission')!='yes': reasons.append('Admission not confirmed')
        reasons.append('Current underwriting and university eligibility unverified')
        results.append({**row,'status':'Historical mismatch' if mismatch else 'Needs verification','reasons':reasons})
    return results

def checklist(p):
    return ['Admission letter','University fee schedule','Academic transcripts','Identity and address documents (submit only to lender)','Income evidence for co-applicant if required','Collateral documents if applicable','Scholarship or funding evidence if applicable']

def retrieve(query, folder):
    # Local lexical retrieval; only manually curated text documents are indexed.
    words=set(re.findall(r'\w+',query.lower())); hits=[]
    for f in folder.glob('*.txt'):
        raw=f.read_text(encoding='utf-8')[:100000]; lines=raw.splitlines()
        if len(lines)<3 or not lines[0].startswith('Source: https://') or not lines[1].startswith('Verified: '): continue
        body='\n'.join(lines[2:])
        for i in range(0,len(body),1200):
            chunk=body[i:i+1200]; score=len(words & set(re.findall(r'\w+',chunk.lower())))
            if score: hits.append((score,{'source':lines[0][8:],'verified':lines[1][10:],'text':chunk}))
    return [v for _,v in sorted(hits,key=lambda x:x[0],reverse=True)[:4]]
