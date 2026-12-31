const links=[['index.html','Home'],['about.html','About'],['events.html','Events'],['team.html','Members'],['contact.html','Contact']];
const here=location.pathname.split('/').pop()||'index.html';
document.getElementById('header').innerHTML=`
<div class="text-xs px-4 py-2 flex flex-wrap gap-3 justify-between"><span><a href="https://www.ieee.org">IEEE.org</a> | <a href="https://ieeexplore.ieee.org">IEEE Xplore</a> | <a href="https://standards.ieee.org">IEEE Standards</a> | <a href="https://spectrum.ieee.org">IEEE Spectrum</a></span><a href="https://www.ieee.org/join">Join IEEE</a></div>
<header class="border-y border-slate-100 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
<a href="index.html"><img src="branch-logo.png" alt="IEEE IGIT Sarang Student Branch" class="h-16"></a>
<nav class="flex flex-wrap gap-5 text-sm">${links.map(([u,n])=>`<a href="${u}" class="${u===here?'text-blue-700 font-semibold':''}">${n}</a>`).join('')}</nav></header>`;
document.getElementById('footer').innerHTML=`
<footer class="bg-slate-50 px-6 py-10 text-sm text-center space-y-3"><b>Advancing Technology for Humanity</b>
<p><a href="https://www.instagram.com/ieee.igit">Instagram</a> · <a href="https://www.linkedin.com/company/ieee-igit-sarang-student-branch">LinkedIn</a></p>
<p><a href="https://www.ieee.org/accessibility_statement.html">Accessibility</a> · <a href="https://www.ieee.org/about/corporate/governance/p9-26.html">Nondiscrimination Policy</a> · <a href="https://privacy.ieee.org/policies">Privacy Policy</a> · <a href="https://www.ieee.org/about/help/site_terms_conditions.html">Terms</a></p>
<p>© Copyright 2026 IEEE – All rights reserved.</p></footer>`;

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
async function show(id,draw){
  const box=document.getElementById(id); if(!box)return;
  try{
    const r=await fetch(`data/${id}.json`,{cache:'no-cache'}); if(!r.ok)throw 0;
    let items=(await r.json()).items||[];
    if(id==='events')items.sort((a,b)=>b.date.localeCompare(a.date));
    box.innerHTML=items.slice(0,+box.dataset.limit||items.length).map(draw).join('')||'Nothing here yet.';
  }catch{box.textContent='Could not load. Please refresh the page.';}
}
const today=new Date().toLocaleDateString('en-CA');
show('events',e=>`<article class="card"><p class="text-sm text-blue-700">${esc(e.date_label||e.date)}${e.date.slice(0,10)>=today?' (upcoming)':''}</p><h3 class="text-xl font-bold mt-2">${esc(e.title)}</h3><p class="text-slate-600 mt-2">${esc(e.description)}</p></article>`);
show('photos',p=>`<img src="${esc(p.image)}" alt="${esc(p.caption)}" class="aspect-[4/3] w-full rounded-2xl object-cover">`);

document.getElementById('form')?.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const form=ev.target,status=document.getElementById('status'),data=new URLSearchParams(new FormData(form));
  data.append('requestType',data.get('request-type'));
  data.append('fullName',data.get('name'));
  data.append('timestamp',new Date().toISOString());
  status.textContent='Sending request...';
  try{
    await fetch('https://script.google.com/macros/s/AKfycbycwU3B7_lK0T9VYurRWJYu8oI67_Sh0tRnAbFQ1he87wjhSob9At1deaFFMODjnmmFrA/exec',{method:'POST',body:data,mode:'no-cors'});
    status.textContent='Request sent.'; form.reset();
  }catch{status.textContent='Could not send. Check your connection and try again.';}
});
