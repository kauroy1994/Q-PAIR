/** A small, deterministic, one-hop model of search over relation views.
 * Each record is an entity–relation–entity fact with a view and source.
 * The seed is fixed so that only the expansion rule changes.
 */
export function retrieve(facts, seedId, policy = 'merged', maxDegree = 60) {
  if (!['none', 'separate', 'merged'].includes(policy)) throw new Error('Unknown policy');
  const seed = facts.find(fact => fact.id === seedId);
  if (!seed) throw new Error('Seed not found');
  if (policy === 'none') return [seed];
  const terms = [seed.subject, seed.object].filter(entity =>
    facts.filter(f => f.subject === entity || f.object === entity).length <= maxDegree);
  const neighbors = facts.filter(f => f.id !== seed.id &&
    (policy === 'merged' || f.view === seed.view) &&
    terms.some(entity => f.subject === entity || f.object === entity));
  return [seed, ...neighbors];
}

export function example(guided, policy, both = false) {
  const facts = [
    {id:1, subject:'North Harbor', relation:'written by', object:'Mira Vale',
      view:'Authorship', source:'Book review'},
    {id:2, subject:'Mira Vale', relation:guided ? 'born in' : 'studied in',
      object:guided ? 'Linton' : 'Eastport', view:guided ? 'Birthplace' : 'Education',
      source:'Biography'}
  ];
  // Both policies receive identical initial matches. Expand once per seed.
  const seeds = both ? facts : [facts[0]];
  const evidence = [...new Set(seeds.flatMap(f => retrieve(facts, f.id, policy)))];
  const author = evidence[0].object;
  const answer = evidence.find(f => f.subject === author && f.relation === 'born in')?.object;
  return { facts, seeds, evidence, answer };
}

/** Both CSV files use unquoted fields without embedded commas. */
export function records(csv) {
  const [head, ...lines] = csv.trim().split(/\r?\n/);
  const keys = head.split(',');
  return lines.map(line => {
    const cells = line.split(',');
    if (cells.length !== keys.length) throw new Error('Invalid row: ' + line);
    return Object.fromEntries(keys.map((key,i) => [key, cells[i]]));
  });
}
