'use strict';
const labs={
 checkout:{title:'Checkout Validation QA',description:'Test common input and boundary conditions using a synthetic checkout form.',objective:'Validate allowed currencies, amount range (1–10000), and email format. No payment is processed.',fields:[['amount','Amount','number',['100']],['currency','Currency','select',['USD','PKR','KWD','XXX']],['email','Email','email',['qa@example.com']]]},
 notification:{title:'Notification Request Validation',description:'Test an isolated communication request without sending any messages.',objective:'Validate the channel, recipient format and 1–160 character message boundary.',fields:[['channel','Channel','select',['email','sms','push']],['recipient','Recipient','text',['qa@example.com']],['message','Message','textarea',['Hello, QA lab!']]]},
 workflow:{title:'Task Workflow Regression',description:'Test valid and invalid transitions in a synthetic status workflow.',objective:'Verify allowed transitions only and prevent invalid jumps such as Open directly to Closed.',fields:[['from','Current status','select',['Open','In Progress','Resolved','Closed']],['to','Requested status','select',['In Progress','Open','Resolved','Closed']]]}
};
const requested=new URLSearchParams(location.search).get('project');const key=Object.prototype.hasOwnProperty.call(labs,requested)?requested:'checkout';const lab=labs[key];
document.title=lab.title+' | QA Practice Lab';document.getElementById('lab-title').textContent=lab.title;document.getElementById('lab-description').textContent=lab.description;document.getElementById('lab-objective').textContent=lab.objective;document.getElementById('lab-csv').href='evidence/'+key+'_test_cases.csv';document.getElementById('lab-report').href='evidence/'+key+'_report.txt';
const fields=document.getElementById('lab-fields');
for(const [id,label,kind,options] of lab.fields){const wrapper=document.createElement('div');wrapper.className='field';const heading=document.createElement('label');heading.htmlFor=id;heading.textContent=label;const input=document.createElement(kind==='select'?'select':kind==='textarea'?'textarea':'input');input.id=id;input.name=id;input.className='lab-input';if(kind==='select'){for(const o of options){const option=document.createElement('option');option.value=o;option.textContent=o;input.append(option);}}else{if(kind!=='textarea')input.type=kind;input.value=options[0];}wrapper.append(heading,input);fields.append(wrapper);}
const presets={checkout:{valid:['100','USD','qa@example.com'],invalid:['0','USD','invalid-email']},notification:{valid:['email','qa@example.com','Hello, QA lab!'],invalid:['email','invalid-email','']},workflow:{valid:['Open','In Progress'],invalid:['Open','Closed']}};
const box=document.getElementById('lab-result');
function showResult(){
 const values=lab.fields.map(f=>document.getElementById(f[0]).value);
 const result=QALabs[key](...values);
 box.dataset.state=result.valid?'pass':'reject';
 const heading=document.createElement('strong');heading.textContent=result.valid?'PASS · Validation accepted':'REJECTED · Validation failed';
 const detail=document.createElement('p');detail.textContent=result.valid?'The test data is valid. No real operation occurred.':result.errors.join(' ');
 box.replaceChildren(heading,detail);
}
function ready(){box.dataset.state='ready';const heading=document.createElement('strong');heading.textContent='Ready to test';const detail=document.createElement('p');detail.textContent='Run validation to inspect the result.';box.replaceChildren(heading,detail);}
function loadPreset(values,run){lab.fields.forEach((field,i)=>{document.getElementById(field[0]).value=values[i];});if(run)showResult();else ready();}
document.getElementById('lab-form').addEventListener('submit',e=>{e.preventDefault();showResult();});
document.getElementById('preset-valid').addEventListener('click',()=>loadPreset(presets[key].valid,true));
document.getElementById('preset-invalid').addEventListener('click',()=>loadPreset(presets[key].invalid,true));
document.getElementById('preset-reset').addEventListener('click',()=>loadPreset(presets[key].valid,false));
fields.addEventListener('input',ready);
