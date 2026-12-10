const assert = require('node:assert/strict');
const {calculateResult,rankStudents,summarize,validateStudent,makeCSV,SAMPLE}=require('./app.js');
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS:',name);}
for(const [mark,grade] of [[100,'A+'],[90,'A+'],[89,'A'],[80,'A'],[79,'B'],[70,'B'],[69,'C'],[60,'C'],[59,'D'],[50,'D'],[49,'E'],[40,'E'],[39,'F'],[0,'F']])test(`Grade boundary ${mark} → ${grade}`,()=>assert.equal(calculateResult(Array(5).fill(mark)).grade,grade));
test('One failed subject overrides aggregate',()=>assert.equal(calculateResult([100,100,100,100,39]).grade,'F'));
test('Reject out-of-range, incomplete and decimal marks',()=>{for(const m of [[101,40,40,40,40],[-1,40,40,40,40],[40,40],[40,40,40,40,40.5],[NaN,40,40,40,40]])assert.throws(()=>calculateResult(m));});
test('Sample class totals and topper',()=>{const rows=rankStudents(SAMPLE),s=summarize(rows);assert.equal(s.toppers[0].name,'Ananya Sen');assert.equal(s.toppers[0].total,470);assert.equal(s.passed,4);assert.equal(s.passRate,80);assert.ok(Math.abs(s.average-76.88)<1e-9);assert.equal(rows.at(-1).rank,null);});
test('Ties share rank, next position skipped',()=>{const rows=rankStudents([{roll:'1',name:'A',marks:[90,90,90,90,90]},{roll:'2',name:'B',marks:[90,90,90,90,90]},{roll:'3',name:'C',marks:[80,80,80,80,80]}]);assert.deepEqual(rows.map(r=>r.rank),[1,1,3]);assert.equal(summarize(rows).toppers.length,2);});
test('Empty and all-failed classes have no topper',()=>{assert.equal(summarize(rankStudents([])).toppers.length,0);assert.equal(summarize(rankStudents([{roll:'1',name:'A',marks:[0,0,0,0,0]}])).toppers.length,0);});
test('Duplicate roll rejected, same roll allowed on edit',()=>{assert.throws(()=>validateStudent({...SAMPLE[0]},SAMPLE));assert.ok(validateStudent({...SAMPLE[0]},SAMPLE,'101'));});
test('CSV output contains expected headers, rows and safe cells',()=>{const csv=makeCSV(rankStudents(SAMPLE));assert.ok(csv.includes('"Ananya Sen"'));assert.ok(csv.includes('"94.00"'));assert.ok(csv.includes('"FAIL"'));assert.ok(makeCSV(rankStudents([{roll:'=1',name:'A, B',marks:[40,40,40,40,40]}])).includes("\"'=1\""));});
console.log(`${passed} tests passed.`);
