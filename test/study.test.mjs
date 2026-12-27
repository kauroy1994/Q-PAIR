import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { records, example, retrieve } from '../docs/model.mjs';
import { scene } from '../docs/scene.mjs';
const data = name => records(readFileSync(new URL('../docs/data/'+name+'.csv',import.meta.url),'utf8'));
const rows = data('estimates');
test('With only the book as seed, the answer requires acquisition and a cross-view join', () => {
  for (const guided of [true,false]) for (const policy of ['none','separate','merged']) {
    const result = example(guided,policy);
    assert.equal(result.answer, guided && policy==='merged' ? 'Linton' : undefined);
    assert.equal(result.evidence.length,policy==='merged'?2:1);
    for(const mobile of [true,false]) assert.doesNotMatch(scene(result,mobile),/NaN|undefined/);
  }
});
test('Within-view searches admit shared entities but stop after one hop', () => {
  const facts = example(true,'merged').facts;
  facts[1].view = facts[0].view;
  facts.push({...facts[1],id:3,subject:'Linton',object:'Coast'});
  assert.deepEqual(retrieve(facts,1,'separate').map(f=>f.id),[1,2]);
  assert.equal(retrieve(facts,1,'merged',1).length,1);
  assert.throws(()=>retrieve(facts,9));
  assert.throws(()=>retrieve(facts,1,'unknown'));
});
test('Every interval contains its estimate and every composite key is unique', () => {
  assert.equal(rows.length,24);
  const keys = new Set();
  for (const r of rows) {
    assert.ok(+r.low <= +r.estimate && +r.estimate <= +r.high);
    keys.add([r.rq,r.corpus,r.contrast,r.sample].join('|'));
  }
  assert.equal(keys.size,rows.length);
  assert.throws(()=>records('a,b\n1'));
});
test('Connected, full-sample, planned and offline comparisons remain distinct', () => {
  const merge = rows.filter(r=>r.rq==='4');
  assert.equal(merge.length,12);
  const main = merge.filter(r=>r.contrast==='Merged vs. separate');
  assert.deepEqual(main.filter(r=>r.sample==='Linked').map(r=>+r.estimate),[4.6,3.6]);
  assert.deepEqual(main.filter(r=>r.sample==='All').map(r=>+r.low>0),[false,true]);
  assert.ok(merge.filter(r=>/plan|Offline/.test(r.contrast)).every(r=>+r.low<=0 && +r.high>=0));
});
test('Index gains match differences between fixed-graph accuracy rows', () => {
  const acc = data('accuracy');
  assert.equal(acc.length,8);
  for (const d of rows.filter(r=>r.rq==='3')) {
    const score = label => Number(acc.find(r=>r.evidence===label)[d.corpus]);
    assert.equal(+(score('QBranch with question index')-score('QBranch with fact index only')).toFixed(1), +d.estimate);
  }
});
test('Changing the source of generated questions reverses the MuSiQue ranking', () => {
  const [a,b] = rows.filter(d=>d.rq==='5');
  assert.ok(+a.low>0 && +b.high<0);
  assert.equal((a.estimate-b.estimate).toFixed(1),'16.8');
});

test('A direct match bypasses the join but cannot recover an unrecorded birthplace', () => {
  for (const guided of [true,false]) for (const policy of ['none','separate','merged']) {
    const result = example(guided,policy,true);
    assert.deepEqual(result.facts,example(guided,policy).facts);
    assert.deepEqual(result.evidence,result.seeds);
    assert.equal(result.seeds.length,2);
    assert.equal(result.answer,guided ? 'Linton' : undefined);
    for (const mobile of [true,false]) assert.doesNotMatch(scene(result,mobile),/NaN|undefined/);
  }
});
