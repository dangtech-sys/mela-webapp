(function(){
  const API = '/api';
  function token(){ return localStorage.getItem('jwt') || ''; }
  function setToken(t){ t ? localStorage.setItem('jwt', t) : localStorage.removeItem('jwt'); }
  const els = {};
  async function login(e){
    e.preventDefault();
    const username = els.user.value.trim();
    const password = els.pass.value.trim();
    const res = await fetch(API + '/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username,password}) });
    if (res.ok) { const d=await res.json(); setToken(d.token); els.loginStatus.textContent='Logged in'; load(); } else { els.loginStatus.textContent='Invalid'; }
  }
  async function approve(id){
    const res = await fetch(API + '/appointments/' + id + '/approve', { method:'POST', headers:{'Authorization':'Bearer '+token()} });
    if (res.ok) load(); else alert('Approve failed');
  }
  async function del(id){
    if (!confirm('Delete #'+id+'?')) return;
    const res = await fetch(API + '/appointments/' + id, { method:'DELETE', headers:{'Authorization':'Bearer '+token()} });
    if (res.status===204) load(); else alert('Delete failed');
  }
  async function load(){
    els.list.innerHTML='Loading...';
    const res = await fetch(API + '/appointments');
    const list = await res.json();
    els.list.innerHTML='';
    list.forEach(a=>{
      const li=document.createElement('li');
      li.style.margin='6px 0';
      li.innerHTML = `<strong>#${a.id}</strong> ${a.name} - ${a.email} - ${a.datetime} - <em>${a.status||'pending'}</em>`;
      const btns=document.createElement('span'); btns.style.marginLeft='8px';
      if (token() && a.status!=='approved'){ const bA=document.createElement('button'); bA.textContent='Approve'; bA.onclick=()=>approve(a.id); btns.appendChild(bA); }
      if (token()){ const bD=document.createElement('button'); bD.textContent='Delete'; bD.style.marginLeft='6px'; bD.onclick=()=>del(a.id); btns.appendChild(bD); }
      li.appendChild(btns); els.list.appendChild(li);
    });
  }
  function init(){
    els.loginForm=document.getElementById('admin-login');
    els.user=document.getElementById('admin-user');
    els.pass=document.getElementById('admin-pass');
    els.loginStatus=document.getElementById('login-status');
    els.list=document.getElementById('admin-list');
    els.logoutBtn=document.getElementById('logout-btn');
    els.loginForm.addEventListener('submit', login);
    els.logoutBtn.addEventListener('click', ()=>{ setToken(''); load(); });
    load();
  }
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded', init):init();
})();