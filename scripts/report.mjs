import { readFileSync } from 'node:fs';
import { records, example } from '../docs/model.mjs';

function read(name) {
  return records(readFileSync(new URL('../docs/data/' + name + '.csv', import.meta.url), 'utf8'));
}
const estimates = read('estimates');
const accuracy = read('accuracy');
const score = (row, key) => Number(accuracy.find(d => d.evidence === row)[key]);
const indexed = key => score('QBranch with question index', key);
const delta = (a,b) => (a - b).toFixed(1);
const effects = estimates.map(({rq, contrast, corpus, sample, estimate, low, high}) =>
  ({ rq, contrast, corpus, sample, points: estimate, interval: [Number(low), Number(high)],
    direction: +low > 0 ? 'above zero' : +high < 0 ? 'below zero' : 'includes zero' }));
console.table(effects);
for (const key of ['MuSiQue','2Wiki']) {
  console.log(key, 'index gain (points)', delta(indexed(key), score('QBranch with fact index only', key)));
  console.log(key, 'indexed minus direct triples (points)', delta(indexed(key), score('Direct triples', key)));
}
const generated = effects.filter(d => d.rq === '5');
console.log('MuSiQue ranking shift (points)',delta(generated[0].points,generated[1].points));
for (const both of [false,true]) {
  for (const guided of [true,false]) {
    for (const policy of ['separate','merged']) {
      const state = example(guided,policy,both);
      console.log('Fictional multi-hop QA example', {
        guided, policy, initialMatches:state.seeds.length,
        recordedRelation:state.facts[1].relation, retrieved:state.evidence.length,
        answer:state.answer ?? 'unresolved'
      });
    }
  }
}
