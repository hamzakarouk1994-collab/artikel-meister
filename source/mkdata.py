import json,re
def uml(w):
    m={'a':'ä','o':'ö','u':'ü','A':'Ä','O':'Ö','U':'Ü'}
    for i in range(len(w)-1,-1,-1):
        c=w[i]
        if c in 'aouAOU':
            if c in 'uU' and i>0 and w[i-1] in 'aA':
                return w[:i-1]+m[w[i-1]]+w[i:]
            return w[:i]+m[c]+w[i+1:]
    raise Exception('no vowel '+w)
def plural(w,p):
    if p.startswith('='): return p[1:]
    if p=='-': return w
    if p.startswith('¨'):
        return uml(w)+p[2:]
    if p.startswith('-'): return w+p[1:]
    raise Exception(p)
lessons=[];items=[];seen=set()
for line in open('/home/claude/app/vocab.txt',encoding='utf8'):
    line=line.strip()
    if not line: continue
    if line.startswith('#'):
        num,date,title=[x.strip() for x in line[1:].split('|')]
        lessons.append({'n':num,'d':date,'t':title});continue
    t,rest=line[0],line[2:]
    a,b,ar=[x.strip() for x in rest.split('|')]
    L=len(lessons)-1
    if t=='n':
        art,w=a.split(' ',1)
        it={'t':'n','art':art,'w':w,'ar':ar,'l':L}
        if b=='Pl': it['plOnly']=1
        elif b: it['pl']=b.replace('=','') if b.startswith('=') else b; it['pf']=plural(w,b)
    elif t=='v': it={'t':'v','w':a,'pf':b,'ar':ar,'l':L}
    else:
        it={'t':'a','w':a,'ar':ar,'l':L}
        if b: it['opp']=b
    key=t+':'+it['w']+(':'+it.get('art','') )
    k=key; i=2
    while k in seen: k=key+'#'+str(i); i+=1
    seen.add(k); it['id']=k
    items.append(it)
js='window.DATA_V=1;\nwindow.LESSONS='+json.dumps(lessons,ensure_ascii=False)+';\nwindow.VOCAB='+json.dumps(items,ensure_ascii=False)+';\n'
open('/home/claude/app/www/data.js','w',encoding='utf8').write(js)
from collections import Counter
print(len(lessons),len(items),Counter(i['t'] for i in items))
for it in items:
    if it.get('pl','').startswith('¨'): print(it['w'],'->',it['pf'],end=' | ')
