'use strict';
const profile=window.PORTFOLIO_PROFILE||{};
document.querySelectorAll('[data-profile]').forEach(el=>{const value=profile[el.dataset.profile];if(typeof value==='string' && value.trim())el.textContent=value;});
if(profile.name){document.title=profile.name+' — Software Quality Assurance Portfolio';}
const emailLink=document.getElementById('email-link');
if(typeof profile.email==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)){
 emailLink.textContent=profile.email;emailLink.href='mailto:'+profile.email;emailLink.hidden=false;document.getElementById('email-note').hidden=true;
}
for(const [key,label] of [['github','GitHub'],['linkedin','LinkedIn']]){
 try{const url=new URL(profile[key]);if(url.protocol!=='https:')continue;const link=document.createElement('a');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent=label;document.getElementById('profile-links').append(link);document.getElementById('profiles-note').hidden=true;}catch{}
}
const menu=document.querySelector('.menu-toggle'),nav=document.getElementById('nav');
function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
window.addEventListener('resize',()=>{if(window.innerWidth>860)setMenu(false);});
const navLinks=[...nav.querySelectorAll('a')],targets=navLinks.map(a=>document.querySelector(a.hash));
const backTop=document.getElementById('back-top');
function updateScroll(){let active=0;targets.forEach((target,i)=>{if(target.getBoundingClientRect().top<=150)active=i;});navLinks.forEach((a,i)=>{a.classList.toggle('active',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});backTop.hidden=window.scrollY<500;}
window.addEventListener('scroll',updateScroll,{passive:true});updateScroll();
backTop.addEventListener('click',()=>{window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
const filters=[...document.querySelectorAll('[data-filter]')],search=document.getElementById('project-search'),cards=[...document.querySelectorAll('.project-card')],count=document.getElementById('project-count'),empty=document.getElementById('empty-state');
let category='all';
function renderProjects(){const query=search.value.trim().toLowerCase();let visible=0;cards.forEach(card=>{const match=(category==='all'||card.dataset.category===category)&&card.dataset.search.includes(query);card.hidden=!match;if(match)visible++;});filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===category)));count.textContent=visible+' project'+(visible===1?'':'s');empty.hidden=visible!==0;}
filters.forEach(btn=>btn.addEventListener('click',()=>{category=btn.dataset.filter;renderProjects();}));search.addEventListener('input',renderProjects);document.getElementById('clear-filter').addEventListener('click',()=>{category='all';search.value='';renderProjects();filters[0].focus();});
const form=document.getElementById('contact-form'),feedback=document.getElementById('form-feedback');
const submitButton=document.getElementById('contact-submit');
const fields=[...form.querySelectorAll('input[required],textarea[required]')];
let sending=false;

function validateField(field){
 const value=field.value.trim();
 let msg='';
 if(!value)msg='Please enter your '+field.name+'.';
 else if(field.name==='email'&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)||field.validity.typeMismatch))msg='Enter a valid email address.';
 else if(field.maxLength>0&&value.length>field.maxLength)msg='Please shorten this field to '+field.maxLength+' characters.';
 document.getElementById(field.name+'-error').textContent=msg;
 field.setAttribute('aria-invalid',String(Boolean(msg)));
 return !msg;
}
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(sending)return;
 const invalid=fields.filter(field=>!validateField(field));
 if(invalid.length){
  feedback.textContent='Please correct the highlighted fields. Your entries have been kept.';
  invalid[0].focus();return;
 }

 // Send a JSON request from the static portfolio to Web3Forms.
 // The access key is a public form-routing identifier, not a Gmail password.
 fields.forEach(field=>{field.value=field.value.trim();});
 const payload=Object.fromEntries(new FormData(form).entries());
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),25000);
 sending=true;
 submitButton.disabled=true;
 submitButton.textContent='Sending…';
 form.setAttribute('aria-busy','true');
 fields.forEach(field=>{field.readOnly=true;});
 feedback.textContent='Sending your message…';
 try{
  const response=await fetch(form.action,{
   method:'POST',
   headers:{'Content-Type':'application/json','Accept':'application/json'},
   body:JSON.stringify(payload),
   signal:controller.signal
  });
  const result=await response.json().catch(()=>null);
  if(response.ok&&result&&result.success===true){
   form.reset();
   feedback.textContent='Message sent successfully! Thank you for getting in touch.';
  }else if(response.status===429){
   feedback.textContent='Too many requests. Please wait before trying again. Your message has been kept.';
  }else if(response.status===401||response.status===403){
   feedback.textContent='The email service rejected this submission. Please use the email link or try again later. Your message has been kept.';
  }else{
   feedback.textContent='Unable to confirm message delivery. Please try again later or use the email link. Your message has been kept.';
  }
 }catch(error){
  feedback.textContent=error.name==='AbortError'
   ?'The request timed out. Delivery could not be confirmed. Your message has been kept.'
   :'Unable to reach the email service. Check your connection or use the email link. Your message has been kept.';
 }finally{
  clearTimeout(timeout);
  sending=false;
  submitButton.disabled=false;
  submitButton.textContent='Send message';
  form.removeAttribute('aria-busy');
  fields.forEach(field=>{field.readOnly=false;});
 }
});
fields.forEach(field=>field.addEventListener('input',()=>{
 if(field.getAttribute('aria-invalid')==='true')validateField(field);
 if(!sending)feedback.textContent='';
}));
// Preserve native required/email validation if JavaScript is unavailable.
form.noValidate=true;
