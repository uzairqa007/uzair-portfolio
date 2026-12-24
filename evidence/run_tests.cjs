/* Run: node run_tests.cjs. Independent demo cases, not employer test data. */
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const labs = require('./qa_labs.js');
const suites = {
 checkout:[
 ['C01','Valid amount and email',[100,'USD','qa@example.com'],true],
 ['C02','Lower boundary',[1,'PKR','qa@example.com'],true],
 ['C03','Below lower boundary',[0,'USD','qa@example.com'],false],
 ['C04','Upper boundary',[10000,'KWD','qa@example.com'],true],
 ['C05','Above upper boundary',[10001,'USD','qa@example.com'],false],
 ['C06','Missing amount',['','USD','qa@example.com'],false],
 ['C07','Invalid email',[20,'USD','broken'],false],
 ['C08','Unsupported currency',[20,'XXX','qa@example.com'],false]
 ],
 notification:[
 ['N01','Valid email message',['email','qa@example.com','Hello'],true],
 ['N02','Invalid email recipient',['email','broken','Hello'],false],
 ['N03','Valid SMS recipient',['sms','+923000000000','Hello'],true],
 ['N04','Missing country code',['sms','03000000000','Hello'],false],
 ['N05','Blank message',['email','qa@example.com',' '],false],
 ['N06','160-character boundary',['email','qa@example.com','A'.repeat(160)],true],
 ['N07','161 characters',['email','qa@example.com','A'.repeat(161)],false],
 ['N08','Invalid channel',['push','qa@example.com','Hello'],false]
 ],
 workflow:[
 ['W01','Start task',['Open','In Progress'],true],
 ['W02','Resolve active task',['In Progress','Resolved'],true],
 ['W03','Close resolved task',['Resolved','Closed'],true],
 ['W04','Disallow Open to Closed',['Open','Closed'],false],
 ['W05','Reopen resolved task',['Resolved','In Progress'],true],
 ['W06','Disallow Closed to Open',['Closed','Open'],false],
 ['W07','Reject unknown status',['Missing','Open'],false],
 ['W08','Disallow same status',['Open','Open'],false]
 ]};
const csv = v => '"'+String(v).replace(/"/g,'""')+'"';
let failures=0;
for (const [suite, cases] of Object.entries(suites)) {
 const results = cases.map(([id,scenario,input,expected]) => {
   const observed=labs[suite](...input).valid;
   let result='PASS';
   try { assert.equal(observed,expected); } catch {result='FAIL';failures++;}
   return [id,scenario,JSON.stringify(input),String(expected),String(observed),result];
 });
 const report = [suite.toUpperCase()+' QA PRACTICE LAB — automated execution','Synthetic data only. Not company software or company test results.','Runtime: '+process.version,'Executed: '+new Date().toISOString(),'',...results.map(r=>r[0]+' | '+r[1]+' | expected '+r[3]+' | observed '+r[4]+' | '+r[5]),'',results.filter(r=>r[5]==='PASS').length+'/'+results.length+' passed'].join('\n')+'\n';
 fs.writeFileSync(__dirname+'/'+suite+'_report.txt',report);
 fs.writeFileSync(__dirname+'/'+suite+'_test_cases.csv',[['ID','Scenario','Input','Expected valid','Actual valid','Result'],...results].map(row=>row.map(csv).join(',')).join('\n')+'\n');
 console.log(report);
}
process.exitCode=failures?1:0;
