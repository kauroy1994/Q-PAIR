import { example, records } from './model.mjs';
import { scene } from './scene.mjs';

const $ = id => document.getElementById(id);
const all = sel => Array.from(document.querySelectorAll(sel));
function select(key, value) {
  all('[data-'+key+']').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === value));
}
let guided = true, policy = 'merged';
const compact = matchMedia('(max-width: 570px)');
function renderDemo() {
  select('guide', guided ? 'on' : 'off');
  select('join', policy);
  const state = example(guided, policy);
  $('birth').classList.toggle('active', guided);
  $('study').classList.toggle('active', !guided);
  $('graph').innerHTML = scene(state, compact.matches);
  $('answer').parentElement.classList.toggle('missing', !state.answer);
  $('answer').textContent = state.answer ? 'Answer · Linton' : 'Birthplace unresolved';
  $('reason').textContent = state.answer
    ? 'Both passages contribute. The review identifies Mira Vale, and the biography supplies her birthplace. Her name connects the two facts.'
    : !guided ? 'The graph records Eastport as the place of study. The birthplace is absent, so even a search across views cannot recover it.'
    : 'The graph contains the birthplace, but the search starts in the authorship view. Merge the views to reach Linton through Mira Vale.';
}
all('[data-guide]').forEach(b => b.onclick = () => { guided = b.dataset.guide === 'on'; renderDemo(); });
all('[data-join]').forEach(b => b.onclick = () => { policy = b.dataset.join; renderDemo(); });
$('reset').onclick = () => { guided = true; policy = 'merged'; renderDemo(); };
if (compact.addEventListener) compact.addEventListener('change', renderDemo);
else compact.addListener(renderDemo);
renderDemo();

const research = [
  null,
  ['Do open questions anticipate later evidence?',
   'In 8,366 new pairs, the model’s question and a plausible alternative concern the same entity. The effect measures how much more often a later fact answers the model’s question. The mean weights the three collections equally.',
   'The clearest difference occurs on 2WikiMultiHopQA. A stricter test that credits only new associations between an entity and a value gives a mean advantage of 1.9 points [1.2, 2.7].'],
  ['Does prior context change what the model records?',
   'The model reads 609 news articles with and without access to earlier facts and open questions. We measure how that context changes the advantage over matched alternatives. The initial advantage is 2.9 percentage points.',
   'The advantage rises to 7.9 points when each reading is scored on its own graph. It is 1.7 points when both are scored on the graph built without prior context. This contrast suggests that context changes which facts enter the graph.'],
  ['Can questions improve access to facts already recorded?',
   'In indexed QBranch, the system searches both the facts and the questions that their source passages answer. We compare this configuration with QBranch using only the fact index. Both configurations use the same facts and cross-view joins. Each benchmark contains 1,000 independent questions.',
   'Accuracy rises from 61.4% to 64.3% on MuSiQue and from 87.0% to 89.7% on 2WikiMultiHopQA. The same facts become easier to retrieve through the questions they answer.'],
  ['When does joining relation views improve answering?',
   'In QBranch, a view contains facts from one of 12 groups of relations. A merged search can follow a shared entity across groups. Separate searches stay within a group. The no-join condition keeps only the initial matches.',''],
  ['Does the source of evaluation questions affect system rankings?',
   'We compare indexed QBranch with a system that retrieves directly extracted triples on MuSiQue. The same two systems answer 600 questions generated from the QBranch graph and 200 generated from the triples. A positive difference favors indexed QBranch.',
   'Changing the source reverses the ranking on MuSiQue. Independent questions favor indexed QBranch by 3.6 points. Across ten systems, generated and independent questions lead to the same decision in 2 of 8 comparisons on MuSiQue and 7 of 8 on 2WikiMultiHopQA.']
];
const explanations = [
  'Among questions with connected evidence, merging improves accuracy on both benchmarks. The graph links all supporting passages for 367 MuSiQue and 495 2WikiMultiHopQA questions.',
  'Across 1,000 questions per benchmark, the 2WikiMultiHopQA interval lies above zero. The MuSiQue interval includes zero. Retrieval recovers every supporting passage for 41.9% of MuSiQue questions after merging, up from 38.1%. On 2WikiMultiHopQA the rate rises from 64.8% to 80.5%.',
  'The merged search can add neighbors to the initial matches. Both intervals lie above zero for questions with connected evidence.',
  'Relative to keeping only initial matches, the estimated gain across all questions is larger on 2WikiMultiHopQA. The MuSiQue interval includes zero.',
  'A plan breaks the question into steps and searches again using earlier answers. Here the comparison is against the same plan without expansion. Both intervals include zero.',
  'Adding paths computed in advance to query-time joins gives estimates near zero. Neither benchmark shows a clear additional gain from storing those paths.'
];
const choices = [
 ['Merged vs. separate','Linked','Merge vs. separate'],
 ['Merged vs. separate','All','Merge vs. separate'],
 ['Merged vs. no join','Linked','Merge vs. no join'],
 ['Merged vs. no join','All','Merge vs. no join'],
 ['Merged vs. no join under a plan','All','Merge vs. no join (plan)'],
 ['Offline paths vs. merged','All','Add precomputed paths']
];
const fmt = n => (+n>0?'+':'')+(+n).toFixed(1).replace('-','−');
let estimates;
function chart(rq, idx=0) {
  const [contrast, sample] = choices[idx];
  const rows = estimates.filter(d => +d.rq === rq &&
    (rq!==4 || (d.contrast === contrast && d.sample === sample)) &&
    (rq!==1 || d.contrast === 'Issued vs. matched questions'));
  const [min,max] = [[0,0],[-4,4],[-10,10],[-6,6],[-6,12],[-15,15]][rq];
  const pos = n => 100*(n-min)/(max-min);
  const label = d => rq===2 || rq===5 ? d.contrast : d.corpus;
  const html = rows.map(d => `<div class="row">
    <b>${label(d)}</b>
    <div class="track" aria-hidden="true"><i class="interval" style="left:${pos(d.low)}%;width:${pos(d.high)-pos(d.low)}%"></i>
    <i class="dot" style="left:${pos(d.estimate)}%"></i></div>
    <div class="value"><b>${fmt(d.estimate)}</b> <span>[${fmt(d.low)}, ${fmt(d.high)}]</span></div>
  </div>`).join('');
  const middle = min===-max ? '0' : '+3';
  $('output').innerHTML = `<div class="plot" style="--zero:${pos(0)}%">${html}
  <div class="row"><span></span><div class="axis"><span>${min}</span><span>${middle}</span><span>+${max}</span></div></div></div>
  <p class="caption">Change in ${['','fulfillment rate','the fulfillment gap','answer accuracy','answer accuracy','answer accuracy'][rq]} · percentage points. Dots show estimates. Lines and brackets show 95% intervals. The dashed line marks zero.</p>
  <p class="take">${rq===4?explanations[idx]:research[rq][2]}</p>`;
}
function show(rq) {
  select('rq',String(rq));
  $('question').textContent = research[rq][0];
  $('design').textContent = research[rq][1];
  $('filters').replaceChildren();
  if (rq===4) {
    $('filters').innerHTML = `<label>Retrieval comparison<select id="compare">${[0,2,4,5].map(i=>'<option value="'+i+'">'+choices[i][2]+'</option>').join('')}</select></label>
    <label>Question set<select id="subset"><option value="0">Connected evidence</option><option value="1">All questions</option></select></label>`;
    const update = () => {
      const c = +$('compare').value, subset = $('subset');
      subset.disabled = c>=4;
      if (subset.disabled) subset.value='1';
      chart(4,c>=4 ? c : c + Number(subset.value));
    };
    $('compare').onchange = $('subset').onchange = update;
  }
  chart(rq);
}
async function csv(path) {
  const response = await fetch('data/'+path+'.csv?v=3');
  if (!response.ok) throw new Error(path);
  return records(await response.text());
}
async function load() {
  const [data, accuracy] = await Promise.all([csv('estimates'),csv('accuracy')]);
  estimates = data;
  $('table').innerHTML = '<table><thead><tr><th scope="col">Evidence</th><th scope="col">MuSiQue</th><th scope="col">2Wiki</th></tr></thead><tbody>'+
    accuracy.map(d=>`<tr class="${d.evidence==='QBranch with question index'?'focus':''}"><th scope="row">${d.evidence}</th><td>${d.MuSiQue}%</td><td>${d['2Wiki']}%</td></tr>`).join('')+'</tbody></table>';
  all('[data-rq]').forEach(b => b.onclick = () => show(+b.dataset.rq));
  show(4);
}
load().catch(()=>{ $('output').textContent='Unable to load the results. Reload this page over HTTP or use the CSV links below.'; });
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('bib').textContent);
    $('copy').textContent = 'Copied ✓';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('bib'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('copy').textContent = 'Selected · copy text';
  }
};
