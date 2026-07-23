'use strict';

const COLORS = ['#FFFFFF','#D9D9D9','#F3E8B7','#C9E1F2','#B7C5D8','#D7EAF5','#CFE8DD','#F1D6DD'];
const params = new URLSearchParams(location.search);
const widgetId = (params.get('id') || '').trim();
const elements = {
  widget: document.getElementById('widget'), modeBtn: document.getElementById('modeBtn'), swatches: document.getElementById('swatches'),
  loading: document.getElementById('loading'), result: document.getElementById('result'), eventTitle: document.getElementById('eventTitle'),
  ddayNumber: document.getElementById('ddayNumber'), ddayCopy: document.getElementById('ddayCopy'), targetDate: document.getElementById('targetDate'),
  progressBar: document.getElementById('progressBar'), status: document.getElementById('status')
};
let current = null;

function formatKoreanDate(dateText) {
  const [y,m,d] = dateText.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
}
function daysBetween(targetText) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const [y,m,d] = targetText.split('-').map(Number);
  return Math.round((Date.UTC(y,m-1,d) - today) / 86400000);
}
function ddayLabel(days) { return days === 0 ? 'D-DAY' : days > 0 ? `D-${days}` : `D+${Math.abs(days)}`; }
function applyTheme(widget) {
  current = widget;
  elements.widget.classList.toggle('dark', widget.darkMode);
  elements.widget.style.setProperty('--widget-bg', widget.darkMode ? '#232326' : widget.color);
  elements.modeBtn.textContent = widget.darkMode ? '다크' : '라이트';
  elements.swatches.replaceChildren();
  COLORS.forEach(color => {
    const dot = document.createElement('span');
    dot.className = `swatch${!widget.darkMode && color.toUpperCase() === widget.color.toUpperCase() ? ' active' : ''}`;
    dot.style.background = color;
    elements.swatches.appendChild(dot);
  });
}
function render(widget) {
  applyTheme(widget);
  const days = daysBetween(widget.targetDate);
  elements.eventTitle.textContent = widget.title;
  elements.ddayNumber.textContent = ddayLabel(days);
  elements.ddayCopy.textContent = days === 0 ? '바로 오늘입니다' : days > 0 ? `${days}일 남았습니다` : `${Math.abs(days)}일 지났습니다`;
  elements.targetDate.textContent = formatKoreanDate(widget.targetDate);
  elements.progressBar.style.width = `${Math.max(8, Math.min(100, 100 - Math.abs(days) / 3))}%`;
  elements.loading.hidden = true;
  elements.result.hidden = false;
  elements.status.textContent = `위젯 ID · ${widget.widgetId}`;
}
async function load() {
  if (!/^[A-Za-z0-9_-]{3,64}$/.test(widgetId)) {
    elements.loading.textContent = '주소에 올바른 위젯 ID가 필요합니다. 예: ?id=exam-2027';
    return;
  }
  try {
    const response = await fetch(`/api/widget?id=${encodeURIComponent(widgetId)}`, { headers: { Accept: 'application/json' } });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || '조회 실패');
    render(payload.widget);
  } catch (error) {
    elements.loading.textContent = error.message;
    elements.status.textContent = '관리자 페이지에서 먼저 D-Day를 생성하세요.';
  }
}
elements.modeBtn.addEventListener('click', () => {
  if (!current) return;
  applyTheme({ ...current, darkMode: !current.darkMode });
});
load();
