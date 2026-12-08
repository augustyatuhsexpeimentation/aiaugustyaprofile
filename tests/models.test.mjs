import test from 'node:test';
import assert from 'node:assert/strict';
import { projects } from '../src/content.mjs';
import { capacityValue, initialWorkflow, transition, evaluateRelease, retrievalOrder, selectPatients, records } from '../public/assets/models.js';

test('all four supplied annual impact models reproduce the stated net values',()=>{for(const p of projects.filter(p=>p.economics)){assert.equal(capacityValue(p.economics).net,p.economics.net,p.slug);}});
test('capacity calculator permits a negative net value and rejects invalid inputs',()=>{assert.equal(capacityValue({volume:100,months:12,minutes:0,rate:65,operating:1000}).net,-1000);assert.throws(()=>capacityValue({volume:-1,months:12,minutes:20,rate:65,operating:0}));});
test('workflow cannot write without specialist approval',()=>{let state=initialWorkflow();for(let i=0;i<10;i++)state=transition(state,'next');assert.equal(state.stage,4);assert.equal(state.approved,false);assert.equal(state.writes,0);state=transition(state,'fail');assert.equal(state.writes,0);});
test('ambiguous write is reconciled exactly once',()=>{let state=initialWorkflow();for(let i=0;i<4;i++)state=transition(state,'next');state=transition(state,'approve');state=transition(state,'fail');assert.equal(state.ambiguous,true);assert.equal(state.writes,1);state=transition(state,'next');assert.equal(state.stage,6);assert.equal(state.writes,1);assert.match(state.log.at(-1),/No duplicate/);state=transition(state,'next');assert.equal(state.writes,1);assert.equal(transition(state,'reset').writes,0);});
test('normal approved workflow completes with one write',()=>{let state=initialWorkflow();for(let i=0;i<4;i++)state=transition(state,'next');state=transition(state,'approve');state=transition(state,'next');assert.equal(state.stage,6);assert.equal(state.writes,1);});
test('regression candidate fails three release gates',()=>{assert.equal(evaluateRelease('stable').pass,true);const result=evaluateRelease('regression');assert.equal(result.pass,false);assert.equal(result.checks.filter(c=>!c.pass).length,3);assert.throws(()=>evaluateRelease('unknown'));});
test('evidence-aware retrieval promotes the matching source',()=>{assert.equal(retrievalOrder('keyword')[0].support,false);assert.equal(retrievalOrder('reranked')[0].support,true);});
test('outreach capacity is bounded and selection follows score order',()=>{assert.equal(selectPatients(4).filter(p=>p.selected).length,4);assert.equal(selectPatients(999).filter(p=>p.selected).length,12);assert.equal(selectPatients(-1).filter(p=>p.selected).length,0);assert.equal(selectPatients(0).filter(p=>p.selected).length,0);});
test('duplicate source retains original clinical event time',()=>{assert.equal(records[2].event,records[0].event);assert.match(records[2].relation,/original/);});
