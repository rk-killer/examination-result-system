'use strict';
const SUBJECTS = ['Mathematics', 'Physics', 'Computer Science', 'English', 'Electronics'];
const MAX = 100, PASS = 40, STORAGE_KEY = 'resultdesk.students.v1';
const SAMPLE = [
  {roll:'101',name:'Ananya Sen',marks:[96,92,98,91,93]},
  {roll:'102',name:'Arjun Das',marks:[86,82,92,78,87]},
  {roll:'103',name:'Meera Roy',marks:[74,72,80,75,69]},
  {roll:'104',name:'Kabir Shah',marks:[64,55,70,61,60]},
  {roll:'105',name:'Ishita Paul',marks:[80,35,85,77,70]}
];
// Pure functions: usable in the browser and the Node test suite.
function validMarks(marks) {
  return Array.isArray(marks) && marks.length === SUBJECTS.length && marks.every(m => Number.isInteger(m) && m >= 0 && m <= MAX);
}
function calculateResult(marks) {
  if (!validMarks(marks)) throw new Error('Enter five whole-number marks between 0 and 100.');
  const total = marks.reduce((sum, mark) => sum + mark, 0);
  const percentage = total / SUBJECTS.length;
  const passed = marks.every(mark => mark >= PASS);
  let grade = 'F';
  if (passed) {
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';
    else grade = 'E';
  }
  return {total, percentage, grade, passed};
}
function rankStudents(students) {
  const rows = students.map(s => ({...s, ...calculateResult(s.marks)}));
  rows.sort((a,b) => Number(b.passed)-Number(a.passed) || b.total-a.total || a.roll.localeCompare(b.roll, undefined, {numeric:true}));
  let previousTotal = null, rank = 0, passIndex = 0;
  for (const row of rows) {
    if (!row.passed) { row.rank = null; continue; }
    passIndex++;
    if (row.total !== previousTotal) rank = passIndex;
    row.rank = rank; previousTotal = row.total;
  }
  return rows;
}
function summarize(rows) {
  const count = rows.length, passed = rows.filter(r => r.passed).length;
  return {count, passed, failed:count-passed, passRate:count?passed/count*100:0,
    average:count?rows.reduce((s,r)=>s+r.percentage,0)/count:0,
    toppers:rows.filter(r=>r.rank===1)};
}
function validateStudent(record, students, editingRoll = null) {
  if (!record.roll.trim() || !record.name.trim()) throw new Error('Roll number and student name are required.');
  if (record.roll.length > 30 || record.name.length > 60) throw new Error('Roll number or name is too long.');
  if (!validMarks(record.marks)) throw new Error('Enter five whole-number marks between 0 and 100.');
  if (students.some(s=>s.roll.toLowerCase()===record.roll.toLowerCase() && s.roll!==editingRoll)) throw new Error('This roll number already exists.');
  return true;
}
function csvCell(value) {
  let s = String(value ?? '');
  if (/^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"'+s.replace(/"/g,'""')+'"';
}
function makeCSV(rows) {
  const header = ['Rank','Roll number','Student name',...SUBJECTS,'Total','Percentage','Grade','Status'];
  return [header,...rows.map(r=>[r.rank??'',r.roll,r.name,...r.marks,r.total,r.percentage.toFixed(2),r.grade,r.passed?'PASS':'FAIL'])].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
if (typeof module !== 'undefined' && module.exports) module.exports = {validMarks,calculateResult,rankStudents,summarize,validateStudent,makeCSV,SAMPLE};
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  let students = [], editingRoll = null, storageOK = true;
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(raw)) for (const s of raw) {
      if (!s || typeof s.roll !== 'string' || typeof s.name !== 'string') continue;
      try { validateStudent(s, students); students.push(s); } catch (_) { /* skip invalid record */ }
    }
  } catch (_) { storageOK = false; }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(students)); storageOK = true; }
    catch (_) { storageOK = false; }
  }
  SUBJECTS.forEach((subject,i)=>{
    const label=document.createElement('label'); label.textContent=subject;
    const input=document.createElement('input'); Object.assign(input,{id:'mark'+i,type:'number',min:'0',max:'100',step:'1',required:true,placeholder:'0–100'});
    label.append(input); $('subjects').append(label);
  });
  const markInputs = SUBJECTS.map((_,i)=>$('mark'+i));
  function readMarks(){return markInputs.map(input=>input.value.trim()===''?NaN:Number(input.value));}
  function preview(){
    const marks=readMarks();
    const partial=marks.filter(m=>Number.isInteger(m)&&m>=0&&m<=100).reduce((s,m)=>s+m,0);
    $('previewTotal').textContent=partial+' / 500';
    $('previewPct').textContent=(partial/5).toFixed(2)+'%';
    $('previewGrade').textContent=validMarks(marks)?`${calculateResult(marks).grade} / ${calculateResult(marks).passed?'PASS':'FAIL'}`:'—';
  }
  function message(text='',error=false){$('formMessage').textContent=text;$('formMessage').classList.toggle('error',error);}
  function resetForm(){ HTMLFormElement.prototype.reset.call($('studentForm'));editingRoll=null;$('formTitle').textContent='Add student';$('save').textContent='Calculate & save';message();preview(); }
  function editStudent(roll){const s=students.find(x=>x.roll===roll);if(!s)return;editingRoll=roll;$('roll').value=s.roll;$('name').value=s.name;markInputs.forEach((input,i)=>input.value=s.marks[i]);$('formTitle').textContent='Edit student';$('save').textContent='Update result';message('Editing roll '+roll);preview();$('roll').focus();}
  function deleteStudent(roll){if(!confirm('Delete student '+roll+'?'))return;students=students.filter(s=>s.roll!==roll);if(editingRoll===roll)resetForm();persist();render();}
  function cell(tr,text,cls=''){const td=document.createElement('td');td.textContent=text;td.className=cls;tr.append(td);return td;}
  function render(){
    const rows=rankStudents(students), summary=summarize(rows);
    $('count').textContent=summary.count;$('passRate').textContent=summary.passRate.toFixed(0)+'%';$('passDetail').textContent=`${summary.passed} passed / ${summary.failed} failed`;
    $('average').textContent=summary.average.toFixed(2)+'%';
    $('topper').textContent=summary.toppers.length===0?'—':summary.toppers.length===1?summary.toppers[0].name:summary.toppers.length+' joint toppers';
    $('topperDetail').textContent=summary.toppers.length?`${summary.toppers[0].total}/500 · ${summary.toppers[0].percentage.toFixed(2)}%${summary.toppers.length>1?' · See rank 1':''}`:'No eligible student yet';
    const q=$('search').value.trim().toLowerCase();const shown=rows.filter(r=>r.name.toLowerCase().includes(q)||r.roll.toLowerCase().includes(q));
    const body=$('resultBody');body.replaceChildren();
    if(!shown.length){const tr=document.createElement('tr');const td=cell(tr,rows.length?'No matching students.':'No results yet. Add a student or load sample data.','empty');td.colSpan=12;body.append(tr);}
    for(const r of shown){
      const tr=document.createElement('tr');cell(tr,r.rank===null?'—':String(r.rank),'rank');const name=cell(tr,r.name,'name');const small=document.createElement('small');small.textContent='Roll '+r.roll;name.append(small);
      r.marks.forEach(m=>cell(tr,m));cell(tr,r.total);cell(tr,r.percentage.toFixed(2)+'%');
      const g=cell(tr,'');const gs=document.createElement('span');gs.className='grade '+(r.grade==='A+'?'aplus':r.grade.toLowerCase());gs.textContent=r.grade;g.append(gs);
      const status=cell(tr,'');const ss=document.createElement('span');ss.className='status '+(r.passed?'pass':'fail');ss.textContent=r.passed?'PASS':'FAIL';status.append(ss);
      const action=cell(tr,'');for(const [label,fn] of [['Edit',()=>editStudent(r.roll)],['Delete',()=>deleteStudent(r.roll)]]){const b=document.createElement('button');b.type='button';b.className='row-btn '+(label==='Delete'?'delete':'');b.textContent=label;b.setAttribute('aria-label',label+' '+r.name);b.addEventListener('click',fn);action.append(b);}body.append(tr);
    }
    $('shown').textContent=`Showing ${shown.length} of ${rows.length} records`;
    document.querySelector('.table-footer span:last-child').textContent=storageOK?'Data saved in this browser only.':'Storage unavailable; data will be lost on reload.';
  }
  $('studentForm').addEventListener('submit',event=>{
    event.preventDefault();const record={roll:$('roll').value.trim(),name:$('name').value.trim(),marks:readMarks()};
    try{validateStudent(record,students,editingRoll);const wasEdit=editingRoll!==null;if(wasEdit)students=students.map(s=>s.roll===editingRoll?record:s);else students.push(record);persist();resetForm();message(wasEdit?'Result updated.':'Result calculated and saved.');render();}catch(err){message(err.message,true);}
  });
  $('reset').addEventListener('click',resetForm);markInputs.forEach(input=>input.addEventListener('input',preview));$('search').addEventListener('input',render);
  $('demo').addEventListener('click',()=>{let added=0;for(const s of SAMPLE){if(!students.some(x=>x.roll.toLowerCase()===s.roll.toLowerCase())){students.push({...s,marks:[...s.marks]});added++;}}persist();render();message(added?`${added} sample records added.`:'Sample roll numbers already exist.');});
  $('clearAll').addEventListener('click',()=>{if(students.length&&confirm('Delete all saved student results?')){students=[];persist();resetForm();render();}});
  $('export').addEventListener('click',()=>{if(!students.length){message('No results to export.',true);return;}const url=URL.createObjectURL(new Blob(['\uFEFF'+makeCSV(rankStudents(students))],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='class-results.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  preview();render();
}
