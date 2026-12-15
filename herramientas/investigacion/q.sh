#!/bin/bash
# usage: q.sh "query" name [n]
D=${EP_DIR:-/tmp/ep}; mkdir -p $D
curl -s -G "https://www.ebi.ac.uk/europepmc/webservices/rest/search" --data-urlencode "query=$1" --data-urlencode "resultType=core" --data-urlencode "format=json" --data-urlencode "pageSize=${3:-3}" -o "$D/$2.json"
python3 -I - "$D/$2.json" <<'PY'
import json,sys
d=json.load(open(sys.argv[1]))
print('hits',d.get('hitCount'))
for r in d.get('resultList',{}).get('result',[]):
  print('##',r.get('title'),'|',r.get('journalInfo',{}).get('journal',{}).get('title'),r.get('pubYear'),'|',r.get('authorString','')[:80],'| doi',r.get('doi'),'| pmid',r.get('pmid'),'| pmcid',r.get('pmcid'))
  print(r.get('abstractText','')[:2200]);print()
PY
