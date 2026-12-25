// Builds gen/texts.json: every phrase the app speaks (words + den/dem drill sentences)
global.window={};require('/home/claude/app/www/data.js');const V=window.VOCAB;
const AKK={der:'den',die:'die',das:'das'},DAT={der:'dem',die:'der',das:'dem'};
function st(it){ if(it.t==='n')return it.art+' '+it.w+(it.pf?'. die '+it.pf:''); if(it.t==='v')return it.w+'. '+it.pf; return it.w+(it.opp?'. '+it.opp:'');}
const s=new Set();for(const it of V){s.add(st(it)); if(it.t==='n'&&!it.plOnly){s.add('Ich suche '+AKK[it.art]+' '+it.w);s.add('Das Handy liegt neben '+DAT[it.art]+' '+it.w);}}
require('fs').writeFileSync('/home/claude/gen/texts.json',JSON.stringify([...s]));console.log(s.size);
