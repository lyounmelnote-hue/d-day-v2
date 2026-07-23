'use strict';

const els = Object.fromEntries(['loginPanel','adminPanel','secretInput','loginBtn','logoutBtn','loginStatus','widgetList','newBtn','editForm','widgetIdInput','titleInput','dateInput','colorInput','darkInput','deleteBtn','openBtn','urlBox','adminStatus'].map(id => [id, document.getElementById(id)]));
let secret = sessionStorage.getItem('paperDdayAdminSecret') || '';
let widgets = [];
let selectedId = '';

async function api(action, values = {}) {
  const response = await fetch('/api/admin', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': secret },
    body: JSON.stringify({ action, ...values })
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || '요청 실패');
  return payload;
}
function setLoggedIn(ok) {
  els.loginPanel.hidden = ok;
  els.adminPanel.hidden = !ok;
  els.logoutBtn.hidden = !ok;
}
function updateUrl() {
  const id = els.widgetIdInput.value.trim();
  els.urlBox.textContent = /^[A-Za-z0-9_-]{3,64}$/.test(id) ? `${location.origin}/?id=${id}` : '위젯 ID를 입력하면 임베드 주소가 표시됩니다.';
}
function clearForm() {
  selectedId = '';
  els.editForm.reset();
  els.colorInput.value = '#FFFFFF';
  els.widgetIdInput.disabled = false;
  updateUrl();
  renderList();
}
function selectWidget(widget) {
  selectedId = widget.widgetId;
  els.widgetIdInput.value = widget.widgetId;
  els.widgetIdInput.disabled = true;
  els.titleInput.value = widget.title;
  els.dateInput.value = widget.targetDate;
  els.colorInput.value = widget.color;
  els.darkInput.checked = widget.darkMode;
  updateUrl();
  renderList();
}
function renderList() {
  els.widgetList.replaceChildren();
  if (!widgets.length) {
    const p = document.createElement('p'); p.textContent = '저장된 위젯이 없습니다.'; p.className = 'admin-status'; els.widgetList.appendChild(p); return;
  }
  widgets.forEach(widget => {
    const button = document.createElement('button'); button.type='button'; button.className=`widget-row${selectedId===widget.widgetId?' active':''}`;
    button.innerHTML=`<strong>${widget.title}</strong><span>${widget.widgetId} · ${widget.targetDate}</span>`;
    button.addEventListener('click',()=>selectWidget(widget)); els.widgetList.appendChild(button);
  });
}
async function refresh() {
  const payload = await api('list'); widgets = payload.widgets || []; renderList();
  if (selectedId) { const found=widgets.find(w=>w.widgetId===selectedId); if(found) selectWidget(found); }
}
async function login() {
  secret = els.secretInput.value || secret;
  els.loginStatus.textContent = '확인 중...';
  try { await api('login'); sessionStorage.setItem('paperDdayAdminSecret', secret); setLoggedIn(true); els.loginStatus.textContent=''; await refresh(); }
  catch(error){ secret=''; sessionStorage.removeItem('paperDdayAdminSecret'); els.loginStatus.textContent=error.message; }
}
els.loginBtn.addEventListener('click',login);
els.secretInput.addEventListener('keydown',e=>{if(e.key==='Enter')login();});
els.logoutBtn.addEventListener('click',()=>{sessionStorage.removeItem('paperDdayAdminSecret'); secret=''; location.reload();});
els.newBtn.addEventListener('click',clearForm);
els.widgetIdInput.addEventListener('input',updateUrl);
els.editForm.addEventListener('submit',async e=>{e.preventDefault(); els.adminStatus.textContent='저장 중...'; try{const payload=await api('upsert',{widgetId:els.widgetIdInput.value.trim(),title:els.titleInput.value.trim(),targetDate:els.dateInput.value,color:els.colorInput.value.toUpperCase(),darkMode:els.darkInput.checked}); selectedId=payload.widget.widgetId; await refresh(); els.adminStatus.textContent='저장했습니다.';}catch(error){els.adminStatus.textContent=error.message;}});
els.deleteBtn.addEventListener('click',async()=>{const id=els.widgetIdInput.value.trim(); if(!id||!confirm(`${id} 위젯을 삭제할까요?`))return; try{await api('delete',{widgetId:id}); clearForm(); await refresh(); els.adminStatus.textContent='삭제했습니다.';}catch(error){els.adminStatus.textContent=error.message;}});
els.openBtn.addEventListener('click',()=>{const id=els.widgetIdInput.value.trim(); if(id) window.open(`/?id=${encodeURIComponent(id)}`,'_blank','noopener');});
if(secret){ els.secretInput.value=secret; login(); } else setLoggedIn(false);
