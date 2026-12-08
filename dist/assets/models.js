// Pure, deterministic demo models. These are teaching examples, not production AI.
export function capacityValue({volume, months, minutes, rate, operating, cash = 0}) {
  const values = [volume, months, minutes, rate, operating, cash];
  if(values.some(n => !Number.isFinite(n) || n < 0)) throw new TypeError('Expected non-negative finite inputs');
  const gross = volume * months * minutes / 60 * rate;
  return { gross, net: gross + cash - operating };
}

export const records = [
  { title:'Active at the January event', copy:'The note documents an active medication at that point in time. It does not establish that the medication is still active today.', event:'Jan 08', documented:'Jan 10', status:'Historically active', relation:'Original assertion', source:'Clinic note · page 2', quote:'“At this visit, Medication A is listed as active.”' },
  { title:'A later event changes the status', copy:'A distinct, later event supersedes the earlier medication status. Both assertions and their sources remain available for review.', event:'Feb 03', documented:'Feb 05', status:'Discontinued at later event', relation:'Supersedes January status', source:'Discharge note · page 4', quote:'“Medication A was discontinued at discharge.”' },
  { title:'Newly received ≠ newly true', copy:'This is a duplicate of the January note. A later ingestion date must not override the February event or increase the apparent strength of evidence.', event:'Jan 08', documented:'Jan 10 · imported Feb 12', status:'Duplicate historical evidence', relation:'Linked to original assertion', source:'Re-imported clinic note · page 2', quote:'“At this visit, Medication A is listed as active.”' },
];
export const researchSources = [
  {id:'a', title:'Therapy A in Condition X: first-line adults', note:'Matches therapy and condition; wrong treatment setting.', match:'Setting mismatch', support:false, text:'Synthetic source A. Adult population, first-line treatment. This study does not establish evidence after prior treatment.'},
  {id:'b', title:'Therapy A after prior treatment in adults', note:'Matches population, condition, and treatment setting.', match:'Relevant evidence', support:true, text:'Synthetic source B. Adults with Condition X after prior treatment. Its population and setting match the question. This demonstration contains no real efficacy findings.'},
  {id:'c', title:'Therapy A in a pediatric cohort', note:'Topically similar; wrong population.', match:'Population mismatch', support:false, text:'Synthetic source C. Pediatric population. A matching drug name does not make its findings applicable to the adult population in the question.'},
];
export const retrievalOrder = method => method === 'reranked' ? [researchSources[1],researchSources[0],researchSources[2]] : researchSources;
export const patients = [.91,.87,.83,.78,.72,.68,.61,.56,.49,.41,.33,.24].map((risk,i)=>({id:`CASE ${String(i+1).padStart(2,'0')}`,risk}));
export function selectPatients(capacity) { const count=Math.min(patients.length,Math.max(0,Math.floor(Number(capacity)||0))); return patients.map((p,i)=>({...p,selected:i<count})); }

export const stages = ['Classify','Retrieve','Draft','Validate','Review','Case update','Complete'];
export const workflowInfo = [
  ['Ready to classify','The request enters an explicit workflow. No sources have been retrieved and no external action has been taken.'],
  ['Retrieve permitted evidence','Apply product, geography, approval, version, and access restrictions before building context.'],
  ['Prepare an evidence-linked draft','Attach a source to each claim and retain the exact source versions used.'],
  ['Check claims and qualifications','Validate figures, source support, and required qualifications before specialist review.'],
  ['Specialist approval required','The model cannot authorize an external response. The walkthrough pauses here until you approve the simulated draft.'],
  ['Checkpoint the approved case update','Use a stable idempotency key. An ambiguous API failure must be reconciled before retrying.'],
  ['Recorded once. Fully traceable.','The simulated case record contains one approved update, with sources, review history, and a stable write identity.'],
];
export const initialWorkflow = () => ({stage:0,approved:false,ambiguous:false,writes:0,log:['Request received. No external writes.']});
export function transition(state, action) {
  const next={...state,log:[...state.log]};
  if(action==='reset')return initialWorkflow();
  if(action==='approve'&&next.stage===4&&!next.approved){next.approved=true;next.stage=5;next.log.push('Specialist approved simulated draft. Checkpoint saved.');}
  else if(action==='fail'&&next.stage===5&&next.approved&&!next.ambiguous){next.ambiguous=true;next.writes=1;next.log.push('Write sent with key CASE-DEMO-001. Response timed out; outcome unknown.');}
  else if(action==='next'){
    if(next.stage===4&&!next.approved)return next;
    if(next.stage===5&&next.approved){next.writes=1;next.stage=6;next.log.push(next.ambiguous?'Reconciled CASE-DEMO-001: update already exists. No duplicate write.':'Update recorded with key CASE-DEMO-001. Exactly one write.');next.ambiguous=false;}
    else if(next.stage<4){next.stage++;next.log.push(`${stages[next.stage-1]} complete. Checkpoint saved.`);}
  }
  return next;
}
export const releaseChecks = [
  {name:'Patient-disjoint split',threshold:'No overlap',unit:'',stable:0,regression:0,test:v=>v===0,format:v=>v===0?'No overlap':`${v} overlaps`},
  {name:'Evidence recall',threshold:'≥ 90%',unit:'%',stable:94,regression:88,test:v=>v>=90},
  {name:'Claim support',threshold:'≥ 97%',unit:'%',stable:98.4,regression:96.2,test:v=>v>=97},
  {name:'p95 latency',threshold:'≤ 2,000 ms',unit:' ms',stable:1720,regression:2380,test:v=>v<=2000},
];
export function evaluateRelease(candidate){if(!['stable','regression'].includes(candidate))throw new TypeError('Unknown candidate');const checks=releaseChecks.map(c=>({name:c.name,threshold:c.threshold,value:c.format?c.format(c[candidate]):`${c[candidate]}${c.unit}`,pass:c.test(c[candidate])}));return{checks,pass:checks.every(c=>c.pass)};}
