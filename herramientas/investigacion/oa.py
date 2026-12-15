import json,sys,urllib.request,urllib.parse
for q in sys.argv[1:]:
  url='https://api.openalex.org/works/doi:'+q if q.startswith('10.') else 'https://api.openalex.org/works?per-page=3&search='+urllib.parse.quote(q)
  d=json.load(urllib.request.urlopen(url))
  for r in (d.get('results') or [d]):
    print('##',r.get('display_name'),'|',r.get('publication_year'),'|',(r.get('primary_location') or {}).get('source',{}) and r['primary_location']['source'].get('display_name') if r.get('primary_location') and r['primary_location'].get('source') else '','|',r.get('doi'),'|',[a['author']['display_name'] for a in r.get('authorships',[])][:4])
    ii=r.get('abstract_inverted_index')
    if ii:
      w={};[w.__setitem__(p,k) for k,ps in ii.items() for p in ps];print(' '.join(w[i] for i in sorted(w)))
    print()
