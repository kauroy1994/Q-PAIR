// Original vector symbols for the manuscript's fictional example.
const book = `<rect x="-31" y="-35" width="59" height="77" rx="5" fill="#601227"/>
<rect x="-28" y="-34" width="58" height="73" rx="4" fill="#f6dcad"/>
<rect x="-31" y="-41" width="58" height="74" rx="5" fill="#a8203e"/>
<path d="M-22-40v72M-16-34h37v59h-37Z" stroke="#fadd9a" fill="none"/>
<circle cx="2" cy="-7" r="14" fill="#fed69b"/><path d="M-8-3L3-18v15Z" fill="#ae2741"/>
<path d="M-9-1h21L6 4H-5Z" fill="#25405b"/><path d="M-8 15h20M-5 20H9" stroke="#ffde98"/>`;
const author = `<circle r="45" fill="#f4dfc5"/><path d="M-29 13Q-36-37 1-38Q30-39 30 13Q24 28 2 29Q-27 26-29 13" fill="#392233"/>
<path d="M-31 32Q-28 15 0 15Q27 15 31 32Q0 58-31 32" fill="#116967"/>
<path d="M-14 17L0 36 14 17" fill="#fff5de"/><rect x="-7" y="6" width="14" height="18" rx="6" fill="#c47754"/>
<path d="M-19-10Q-8-11-3-24Q5-12 19-10Q17 14 0 15Q-17 13-19-10" fill="#eaab7f"/>
<g fill="#462e33"><circle cx="-8" cy="-5" r="1.8"/><circle cx="8" cy="-5" r="1.8"/></g>
<path d="M-5 5Q0 10 5 5" stroke="#a52e42" stroke-width="2" fill="none"/>`;
const town = `<circle r="45" fill="#d1e9e9"/><circle cx="20" cy="-22" r="10" fill="#edb552"/>
<path d="M-44 7L-17-20 0 3 13-10 42 10V16H-42Z" fill="#69aca0"/>
<path d="M-40 18H40Q34 43 0 45Q-32 44-40 18" fill="#1e8287"/>
<path d="M-26 28h20M0 35h17M9 26h20" stroke="white" stroke-width="2"/>
<path d="M-24 18L-20-24H-9L-4 18Z" fill="white"/>
<path d="M-23-26l9-9 9 9ZM-21-15h13v8h-14ZM-23 1h17v8h-18Z" fill="#a81d38"/>
<path d="M3 18V2h26v16Z" fill="#ffe2ab"/><path d="M0 2l16-14L32 2Z" fill="#a53032"/><path d="M12 18V8h7v10" fill="#25405b"/>`;
const campus = `<circle r="45" fill="#f3e6ce"/><path d="M-31-13L0-33 31-13Z" fill="#a51a3a"/><path stroke="#79522f" stroke-width="6" d="M-22-9V20M-7-9V20M7-9V20M22-9V20M-31 24H31M-30-9H30"/><path d="M-26 30h52" stroke="#9e1739" stroke-width="4"/>`;

export function scene(state, narrow) {
  const joined = state.evidence.length === 2;
  const direct = state.seeds.length === 2;
  const fact = state.facts[1];
  const width = narrow ? 310 : 670;
  const points = narrow ? [[60,55],[250,167],[60,280]] : [[75,97],[335,97],[595,97]];
  const node = (i, art, name) => {
    const [x,y] = points[i];
    return `<g transform="translate(${x},${y})"><circle r="51" fill="white" stroke="${i===2&&!joined?'#95a3ae':'#126b71'}" stroke-width="2"/>${art}<text y="73" font-size="16" font-weight="700">${name}</text></g>`;
  };
  const arrow = (i, label, group, active) => {
    const [x,y] = points[i], [u,v] = points[i+1];
    const targetX = narrow ? 155 : (x+u)/2;
    const targetY = narrow ? (i ? 276 : 51) : 97;
    const labelX = narrow ? 191 : targetX;
    const d = narrow ? (i ? 'M250 249 Q250 278 217 278 H119' : 'M113 55 H218 Q250 55 250 109') : 'M'+(x+52)+' 97 H'+(u-59);
    const color = active ? '#086b68' : '#8796a0';
    return `<path d="${d}" class="${active && !(direct && i===1)?'path':''}" style="stroke:${color}" fill="none" stroke-width="2" stroke-dasharray="3 5" marker-end="url(#tip${i})"/>
      <defs><marker id="tip${i}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5 0 10Z" fill="${color}"/></marker></defs>
      <text x="${labelX}" y="${targetY-12}" font-size="15" font-weight="600">${label}</text>
      <text x="${narrow ? 173 : labelX}" y="${targetY+24}" font-size="13" fill="${active?'#076966':'#5d6873'}">${group}</text>`;
  };
  return `<svg viewBox="0 0 ${width} ${narrow?365:190}" text-anchor="middle" fill="#142539">
    ${arrow(0,'written by','Authorship',true)}${arrow(1,fact.relation,fact.view,joined)}
    ${node(0,book,'North Harbor')}${node(1,author,'Mira Vale')}${node(2,fact.object==='Linton'?town:campus,fact.object)}
    </svg>`;
}
