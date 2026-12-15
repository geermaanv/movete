import re,sys
t=open(sys.argv[1]).read();t=re.sub('<[^>]+>',' ',t);t=re.sub(r'\s+',' ',t)
w=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 350
for k in sys.argv[3:]:
  for m in list(re.finditer(k,t,re.I))[:4]: print('['+k+'] ..',t[max(0,m.start()-w):m.end()+w]);print()
