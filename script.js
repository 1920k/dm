// app.js — comportamento do login / painel fictício
const loginForm = document.getElementById('login-form');
const loginScreen = document.getElementById('login-screen');
const panelScreen = document.getElementById('panel-screen');
const userDisplay = document.getElementById('user-display');
const coinsEl = document.getElementById('coins');
const coinsEl2 = document.getElementById('coins-2');
const sinsEl = document.getElementById('sins');
const evilBtn = document.getElementById('evil-btn');
const redeemBtn = document.getElementById('redeem-btn');
const logEl = document.getElementById('log');
const logoutBtn = document.getElementById('logout');
const flame = document.getElementById('flame');

const INITIAL_COINS = 100;

// util: load state from localStorage
function getState() {
  try {
    const s = JSON.parse(localStorage.getItem('inferno_state') || '{}');
    return {
      user: s.user || null,
      coins: typeof s.coins === 'number' ? s.coins : INITIAL_COINS,
      sins: typeof s.sins === 'number' ? s.sins : 0,
      logs: Array.isArray(s.logs) ? s.logs : []
    };
  } catch (e) {
    return {user:null, coins: INITIAL_COINS, sins:0, logs:[]};
  }
}
function saveState(state){
  localStorage.setItem('inferno_state', JSON.stringify(state));
}

let state = getState();
renderPanelFromState();

loginForm.addEventListener('submit', (ev)=>{
  ev.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  if(!username || !password){
    alert('Preencha usuário e senha (é só um demo).');
    return;
  }

  // login fictício
  state.user = username;
  if(typeof state.coins !== 'number') state.coins = INITIAL_COINS;
  saveState(state);
  showPanel();
});

logoutBtn.addEventListener('click', ()=>{
  state.user = null;
  saveState(state);
  showLogin();
});

evilBtn.addEventListener('click', ()=>{
  if(!state.user){
    alert('Faça login para cometer o mal.');
    return;
  }

  // ação fictícia: cada "mal" custa 7 moedas e aumenta 1 pecado
  const cost = 7;
  if(state.coins < cost){
    appendLog('As chamas recusam sua oferta — você não tem moedas suficientes.');
    flashFlame();
    return;
  }

  state.coins -= cost;
  state.sins += 1;
  const now = new Date().toLocaleString();
  const entry = `${now} — ${state.user} cometeu o mal e pagou ${cost} moedas. Pecados: ${state.sins}.`;
  state.logs.unshift(entry);
  if(state.logs.length>40) state.logs.pop();
  saveState(state);
  renderPanelFromState();
  appendLog(entry);
  // efeito visual
  flashFlame();
});

redeemBtn.addEventListener('click', ()=>{
  // brincadeira: "recuperar" restaura uma parte, mas custa sacrifício de pecados
  if(state.sins < 2){
    appendLog('Recuperação falhou — pecados insuficientes para troca mística.');
    flashFlame(0.25);
    return;
  }
  const restored = 20;
  state.sins -= 2;
  state.coins += restored;
  const now = new Date().toLocaleString();
  const entry = `${now} — Rituais de reparação: +${restored} moedas, -2 pecados.`;
  state.logs.unshift(entry);
  saveState(state);
  renderPanelFromState();
  appendLog(entry);
  flashFlame();
});

// utilities UI
function renderPanelFromState(){
  if(state.user){
    loginScreen.classList.add('hidden');
    panelScreen.classList.remove('hidden');
    userDisplay.textContent = state.user;
  } else {
    showLogin();
  }
  coinsEl.textContent = `💰 ${state.coins}`;
  coinsEl2.textContent = state.coins;
  sinsEl.textContent = state.sins;
  renderLogs();
}

function showLogin(){
  loginScreen.classList.remove('hidden');
  panelScreen.classList.add('hidden');
}

function showPanel(){
  loginScreen.classList.add('hidden');
  panelScreen.classList.remove('hidden');
  renderPanelFromState();
}

function appendLog(text){
  state.logs.unshift(text);
  if(state.logs.length>80) state.logs.length = 80;
  saveState(state);
  renderLogs();
}

function renderLogs(){
  logEl.innerHTML = state.logs.map(l => `<div class="log-entry">• ${escapeHtml(l)}</div>`).join('');
}

function flashFlame(intensity=1.0){
  flame.classList.remove('hidden');
  flame.classList.add('show');
  flame.style.opacity = (0.06 + 0.18 * intensity).toString();
  setTimeout(()=>{ flame.classList.remove('show'); }, 700);
}

function escapeHtml(str){
  return str.replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

// init: if user already logged in, show panel
if(state.user){
  showPanel();
}
