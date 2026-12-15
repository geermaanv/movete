#!/bin/bash
# ft.sh PMCID width keywords...
D=${EP_DIR:-/tmp/ep}; mkdir -p $D
id=$1; w=$2; shift 2
[ -s $D/$id.xml ] || curl -s "https://www.ebi.ac.uk/europepmc/webservices/rest/$id/fullTextXML" -o $D/$id.xml
head -c 120 $D/$id.xml | grep -q '"status":500' && { rm $D/$id.xml; curl -s "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=${id#PMC}" -o $D/$id.xml; }
echo "size $(wc -c < $D/$id.xml)"
python3 -I "$(dirname "$0")/grab.py" $D/$id.xml $w "$@"
