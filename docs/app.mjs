import { example, records } from './model.mjs?v=4';
import { scene } from './scene.mjs?v=4';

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
  const both = $('both').checked;
  const state = example(guided, policy, both);
  $('matchCount').textContent = state.evidence.length + ' of 2 facts retrieved';
  $('traceText').textContent = both
    ? 'Both facts match directly. Neither search needs to cross a view boundary.'
    : policy === 'separate'
    ? 'The review matches the query. The biography fact is in another view, so this search cannot reach it from the review.'
    : 'The review matches the query. The search follows Mira Vale into the ' + state.facts[1].view.toLowerCase() + ' view.';
  $('birth').classList.toggle('active', guided);
  $('study').classList.toggle('active', !guided);
  $('graph').innerHTML = scene(state, compact.matches);
  $('answer').parentElement.classList.toggle('missing', !state.answer);
  $('answer').textContent = state.answer ? 'Answer · Linton' : 'Birthplace unresolved';
  $('reason').textContent = !guided
    ? 'The model recorded Eastport as the place of study. The graph lacks the birthplace, so no search can supply it.'
    : !state.answer
    ? 'The graph contains Linton, but the reader only received the authorship fact. Allow a join or include both initial matches.'
    : 'The review identifies Mira Vale as the author. The biography gives her birthplace. Together these facts answer the user’s question.';
}
all('[data-guide]').forEach(b => b.onclick = () => { guided = b.dataset.guide === 'on'; renderDemo(); });
all('[data-join]').forEach(b => b.onclick = () => { policy = b.dataset.join; renderDemo(); });
$('both').onchange = renderDemo;
$('reset').onclick = () => { $('both').checked = false; guided = true; policy = 'merged'; renderDemo(); };
if (compact.addEventListener) compact.addEventListener('change', renderDemo);
else compact.addListener(renderDemo);
renderDemo();

const research = [
  null,
  ['Do open questions predict what later passages will reveal?',
   'In 8,366 new pairs, the model’s question and a plausible alternative concern the same entity. The effect measures how much more often a later fact answers the model’s question. The mean weights the three collections equally.',
   'The clearest difference occurs on 2WikiMultiHopQA. A stricter test that credits only new associations between an entity and a value gives a mean advantage of 1.9 points [1.2, 2.7].'],
  ['How does prior context affect prediction and evidence acquisition?',
   'The model reads 609 news articles twice in publication order, first without earlier facts and open questions and then with both. The gap measures how much more often later graph entries answer the model’s questions than plausible alternatives about the same entities. The reference graph comes from the first reading.',
   'The gap widens by 5.0 points when we use each reading’s own graph. On the reference graph, the change is −1.2 points and the 95% interval spans zero. This suggests that prior context helps the model identify and record relevant facts. With the evidence held fixed, we find no clear improvement in prediction.'],
  ['Does indexing facts by the questions they answer improve accuracy?',
   'Q-PAIR generates questions that each passage already answers. We first search the facts directly. We then repeat the search with an additional index that retrieves facts through similar answered questions. Both searches use the same graph and cross-view joins. Each benchmark contains 1,000 independently written multi-hop questions.',
   'Accuracy rises from 61.4% to 64.3% on MuSiQue and from 87.0% to 89.7% on 2WikiMultiHopQA. The same facts become easier to retrieve through the questions they answer.'],
  ['When does a cross-view join improve multi-hop QA?',
   'We group facts into 12 views by the semantic similarity of their relation names. All methods start with the same matches, which can span several views. Separate searches follow shared entities within each match’s view. Merged search can also follow those entities into other views. No join keeps only the initial matches.',''],
  ['Does the source of evaluation questions affect system rankings?',
   'After graph construction, we generate multi-hop questions from pairs of facts sharing an entity. We compare indexed Q-PAIR with a system that retrieves directly extracted triples on MuSiQue. The same two systems answer 600 questions generated from the Q-PAIR graph and 200 generated from the triples. A positive difference favors indexed Q-PAIR.',
   'Changing the source reverses the ranking on MuSiQue. Independent questions favor indexed Q-PAIR by 3.6 points. Across ten systems, generated and independent questions lead to the same decision in 2 of 8 comparisons on MuSiQue and 7 of 8 on 2WikiMultiHopQA.']
];
const explanations = [
  'Shared entities connect all supporting passages for 367 of 1,000 MuSiQue questions and 495 of 1,000 2WikiMultiHopQA questions. On both subsets, following shared entities across views gives more accurate answers than searching each view separately. Select All questions to see how the estimates change across the full benchmarks.',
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
  $('breakdown').innerHTML = rq === 2 ? `
    <table class="gap"><caption>Answer-rate gap by reading and scoring graph (percentage points)</caption>
    <thead><tr><th scope="col">Evidence used to check predictions</th><th scope="col">Without prior context</th><th scope="col">With prior context</th></tr></thead>
    <tbody><tr><th scope="row">Each reading’s own graph</th><td>2.9</td><td>7.9</td></tr>
    <tr><th scope="row">Same reference graph</th><td>2.9</td><td>1.7</td></tr></tbody></table>
    <p class="caption">The chart shows the difference between the two columns. This test uses batches 1–8 and excludes self-references, so the baseline differs from RQ 1.</p>` : '';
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
  const response = await fetch('data/'+path+'.csv?v=5');
  if (!response.ok) throw new Error(path);
  return records(await response.text());
}
async function load() {
  const [data, accuracy] = await Promise.all([csv('estimates'),csv('accuracy')]);
  estimates = data;
  $('table').innerHTML = '<table><thead><tr><th scope="col">Evidence</th><th scope="col">MuSiQue</th><th scope="col">2Wiki</th></tr></thead><tbody>'+
    accuracy.map(d=>`<tr class="${d.evidence==='Q-PAIR with question index'?'focus':''}"><th scope="row">${d.evidence}</th><td>${d.MuSiQue}%</td><td>${d['2Wiki']}%</td></tr>`).join('')+'</tbody></table>';
  all('[data-rq]').forEach(b => b.onclick = () => show(+b.dataset.rq));
  show(1);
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
