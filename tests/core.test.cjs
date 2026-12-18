const {test}=require("node:test");
const assert=require("node:assert/strict");
const c=require("../apps-script/Core.gs"), d=require("../data/demo.json");
const run=()=>c.reconcile(d.registrations,d.attendance,d.events,d.feedback);
test("fixture reconciliation and reporting totals",()=>{
 const r=run(); assert.deepEqual(r.summary,require("../examples/results.json"));
 assert.equal(r.participants.length,24); assert.equal(r.visits.length,76);
 assert.equal(new Set(r.visits.map(v=>v[0]+"|"+v[1])).size,76);
 assert.equal(r.eventMetrics.reduce((n,e)=>n+e[2],0),76);
 assert.equal(r.participants.reduce((n,p)=>n+p[4],0),76);
});
test("reconciliation is deterministic and does not mutate inputs",()=>{
 const before=JSON.stringify(d); assert.deepEqual(run(),run());assert.equal(JSON.stringify(d),before);
});
test("flags duplicate, conflict, missing registration, and nonattendance",()=>{
 const codes=run().exceptions.map(e=>e[2]);
 for(const code of ["DUPLICATE_REGISTRATION","CONFLICTING_REGISTRATION","DUPLICATE_ATTENDANCE","UNKNOWN_STUDENT","UNKNOWN_EVENT","NOT_ATTENDED","NO_CONSENT"])assert.ok(codes.includes(code),code);
});
test("only reviewed anonymized excerpts go to AI",()=>{
 const f=c.buildPrompt(run().feedback);assert.equal(f.allowed,12);assert.equal(f.omitted,1);
 assert.ok(!/STU-\d{4}/.test(f.prompt));
 const injected=c.buildPrompt([{review:"Approved",excerpt:"Email me at demo@example.test"},{review:"Pending",excerpt:"Nice session"},{review:"Approved",excerpt:"Useful examples"}]);
 assert.equal(injected.allowed,1);assert.ok(!injected.prompt.includes("demo@example.test"));
});
test("draft-only check-ins and formula injection guard",()=>{
 const r=run();assert.equal(r.queue.length,2);assert.ok(r.queue.every(x=>x[4]==="Draft: staff review"));
 assert.equal(c.safeText("=IMPORTXML()"),"'=IMPORTXML()");assert.equal(c.student(" stu-0001 "),"STU-0001");
});
test("empty inputs return a valid empty report",()=>{
 const r=c.reconcile([],[],[],[]);assert.equal(r.summary.participants,0);assert.equal(r.summary.averageRating,null);
});
