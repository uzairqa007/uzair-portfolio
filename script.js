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
function validateField(field){const value=field.value.trim();let msg='';if(!value)msg='Please enter your '+field.name+'.';else if(field.name==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))msg='Enter a valid email address.';document.getElementById(field.name+'-error').textContent=msg;field.setAttribute('aria-invalid',String(Boolean(msg)));return !msg;}
form.addEventListener('submit',event=>{event.preventDefault();const fields=[...form.querySelectorAll('input,textarea')],invalid=fields.filter(field=>!validateField(field));if(invalid.length){feedback.textContent='Please correct the highlighted fields. Your entries have been kept.';invalid[0].focus();return;}feedback.textContent='Validation successful. This is a demonstration only; no message was sent or stored.';if(!emailLink.hidden){const a=document.createElement('a');a.textContent=' Open your email application.';a.href='mailto:'+profile.email+'?subject='+encodeURIComponent(form.subject.value.trim())+'&body='+encodeURIComponent('From: '+form.name.value+' ('+form.email.value+')\n\n'+form.message.value);feedback.append(a);}});
form.querySelectorAll('input,textarea').forEach(field=>field.addEventListener('input',()=>{if(field.getAttribute('aria-invalid')==='true')validateField(field);feedback.textContent='';}));
