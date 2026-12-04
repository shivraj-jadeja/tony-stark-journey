import { selectSuit, onSuitSelect } from '../core/selection.js';
export const features = [
  ['Flight / propulsion', /\b(flight|thrusters?|propulsion|jetpack|rocket booster)\b/i, 'FL'],
  ['AI interface', /J\.A\.R\.V\.I\.S\.|F\.R\.I\.D\.A\.Y\.|\bAI interface\b/i, 'AI'],
  ['Nanotechnology', /\b(nanotechnology|nano-armor|nanotech|nanites|nanobots)\b/i, 'NT'],
  ['Stealth', /\b(stealth|chameleon)\b/i, 'ST'],
  ['Rescue', /\brescue\b/i, 'RS'],
  ['Remote / modular', /\b(remote piloting|prehensile|modular|detach)\b/i, 'RM']
];
export const mentions = (s, pattern) => pattern.test(s.ability || '');
export async function mountEvidence(root, suits) {
  const ui = d3.select(root);
  ui.selectAll('*').remove();   // safe to re-run if a lazy mount is retried
  const secondary = await d3.csv('data/processed/armor_evidence.csv').catch(() => []);
  const lookup = new Map(secondary.map(r => [`${r.mark}:${r.feature}`, r]));
  const state = (s,f) => { const primary = mentions(s,f[1]), ref = lookup.get(`${s.mark}:${f[0]}`); return {primary,ref,level:primary && ref ? 3 : ref ? 2 : primary ? 1 : 0}; };
  const labels = ['Unknown','Dataset mention','Wiki mention','Both sources mention'];
  const colors = ['#263442','#e3a83c','#5fd8ff','#7ce7ae'];
  const controls = ui.append('div').attr('class','evidence-controls');
  function picker(label, options, initial) {
    const select = controls.append('label').text(label+' ').append('select');
    select.selectAll('option').data(options).join('option').attr('value',d=>d.value).text(d=>d.label);
    return select.property('value',initial);
  }
  const options=suits.map(s=>({value:s.mark,label:s.model}));
  const a=picker('Suit A',options,1), b=picker('Suit B',options,85);   // story default: the cave suit vs the snap suit
  const era=picker('Matrix era',[{value:'all',label:'All eras'},...Array.from(new Set(suits.map(s=>s.era)),e=>({value:e,label:e}))],'all');
  const legend=ui.append('div').attr('class','ev-legend');
  legend.selectAll('span').data(labels).join('span').style('border-left-color',(_,i)=>colors[i]).text(d=>d);
  ui.append('p').attr('class','note').text('Equal segments encode evidence status, not power. Wiki matches are automated candidates for review, not independent confirmation. Unknown is not absence.');
  const cards=ui.append('div').attr('class','ev-cards');
  const stats=ui.append('div').attr('class','ev-stats').attr('aria-live','polite');
  const detail=ui.append('div').attr('class','ev-detail').attr('aria-live','polite');
  const summary=ui.append('div').attr('class','ev-summary');
  const fold=ui.append('details').attr('class','ev-fold');
  fold.append('summary').text(`Show the full evidence matrix (all ${suits.length} suits)`);
  const matrix=fold.append('div').attr('class','evidence-scroll');
  let selectedMark=null;
  function inspect(s,f) {
    const v=state(s,f); detail.selectAll('*').remove();
    detail.append('h3').text(`${s.model} / ${f[0]} — ${labels[v.level]}`);
    detail.append('p').text('Dataset description: '+(s.ability||'Not supplied'));
    detail.append('a').attr('href','https://www.kaggle.com/datasets/butleriii/mcu-iron-man-suits-dataset').text('Dataset source');
    if(v.ref){detail.append('p').text('Cached wiki excerpt: '+v.ref.excerpt);detail.append('a').attr('href',v.ref.url).text('Review armor page · '+v.ref.fetched);}
    else detail.append('p').text('No matching excerpt extracted from the cached capability section.');
  }
  function render(){
    const pair=[a,b].map(p=>suits.find(s=>s.mark===+p.property('value')));
    cards.selectAll('*').remove(); stats.selectAll('*').remove(); summary.selectAll('*').remove(); matrix.selectAll('*').remove();
    pair.forEach((s,i)=>{
      const card=cards.append('div').attr('class','ev-card'); card.append('h3').text(`${i?'B':'A'} / ${s.model}`);
      const svg=card.append('svg').attr('viewBox','0 0 280 230').attr('role','group').attr('aria-label',s.model+' evidence fingerprint');
      const g=svg.append('g').attr('transform','translate(140,112)');
      [40,70,90].forEach(r=>g.append('circle').attr('r',r).attr('fill','none').attr('stroke','#344858').attr('stroke-dasharray','3 5'));
      const arc=d3.arc().innerRadius(43).outerRadius(82).cornerRadius(4);
      features.forEach((f,j)=>{const v=state(s,f), angle=j*Math.PI/3, p=g.append('path').attr('d',arc({startAngle:angle-.46,endAngle:angle+.46})).attr('fill',colors[v.level]).attr('stroke','#8296aa').attr('tabindex',0).attr('role','button').attr('aria-label',`${f[0]}: ${labels[v.level]}`).on('click',()=>inspect(s,f)).on('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(s,f);}});p.append('title').text(`${f[0]}: ${labels[v.level]}`);g.append('text').attr('x',102*Math.sin(angle)).attr('y',-102*Math.cos(angle)+4).attr('text-anchor','middle').attr('fill','#eaf9ff').attr('font-size',12).text(f[2]);});
      g.append('text').attr('text-anchor','middle').attr('fill','#fff').attr('font-size',25).attr('y',8).text(s.mark);
      card.append('p').text(`${features.filter(f=>state(s,f).level).length} / ${features.length} categories with mentions`);
    });
    const counts=[0,0,0]; features.forEach(f=>{const x=pair.map(s=>!!state(s,f).level);counts[x[0]&&x[1]?0:x[0]||x[1]?1:2]++;});
    ['Shared mentions','One-sided mentions','Both unknown'].forEach((l,i)=>{const c=stats.append('div');c.append('strong').text(counts[i]);c.append('span').text(l);});
    const visible=suits.filter(s=>era.property('value')==='all'||s.era===era.property('value'));
    summary.append('h3').text(`Evidence coverage · ${visible.length} suits`);
    features.forEach(f=>{const n=visible.filter(s=>state(s,f).level).length;const r=summary.append('div').attr('class','ev-bar');r.append('span').text(f[0]);r.append('div').append('i').style('width',`${visible.length?100*n/visible.length:0}%`);r.append('b').text(`${n}/${visible.length}`);});
    const table=matrix.append('table').attr('class','evidence-table');
    table.append('thead').append('tr').selectAll('th').data(['Suit',...features.map(f=>f[2])]).join('th').text(d=>d);
    const tr=table.append('tbody').selectAll('tr').data(visible).join('tr').classed('ev-selected',s=>pair.some(p=>p.mark===s.mark)||selectedMark===s.mark);
    tr.append('th').attr('scope','row').append('button').text(s=>s.model).on('click',(e,s)=>{b.property('value',s.mark);selectSuit(s);render();});
    tr.selectAll('td').data(s=>features.map(f=>({s,f,v:state(s,f)}))).join('td').append('button').attr('class','ev-cell').style('background',d=>colors[d.v.level]).attr('aria-label',d=>`${d.s.model}, ${d.f[0]}: ${labels[d.v.level]}`).attr('title',d=>`${d.f[0]}: ${labels[d.v.level]}`).text(d=>['?','D','W','D+W'][d.v.level]).on('click',(e,d)=>inspect(d.s,d.f));
    inspect(pair[0],features[0]);
  }
  [a,b,era].forEach(p=>p.on('change',render));
  onSuitSelect(s=>{selectedMark=s.mark;matrix.selectAll('tbody tr').classed('ev-selected',d=>d.mark===selectedMark||d.mark===+a.property('value')||d.mark===+b.property('value'));});
  render();
}
