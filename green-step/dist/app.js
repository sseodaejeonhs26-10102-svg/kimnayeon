'use strict';
const $ = (id) => document.getElementById(id);
const KEY = 'green-step-v1';
const ACTIONS = { cup: { name: '텀블러 사용', icon: '☕', factor: 30 }, recycle: { name: '페트병 분리배출', icon: '♻️', factor: 50 }, buy: { name: '친환경 제품 구매', icon: '🛍️', factor: 100 } };
const day = (date = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(date);
let records = [];
try { const saved = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(saved)) records = saved.filter(r => r && ACTIONS[r.action] && Number.isInteger(r.quantity) && r.quantity > 0 && r.quantity <= 100 && Number.isFinite(r.time)); } catch { /* Start fresh when local storage is unavailable or invalid. */ }
let toastTimer, photoUrl;
function toast(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 3500); }
function save(next) { try { localStorage.setItem(KEY, JSON.stringify(next)); records = next; render(); return true; } catch { toast('브라우저 저장 공간에 기록할 수 없습니다. 저장 설정을 확인해 주세요.'); return false; } }
function render() {
  const total = records.reduce((n, r) => n + ACTIONS[r.action].factor * r.quantity, 0);
  $('carbon').textContent = total.toLocaleString('ko-KR'); $('points').textContent = (records.length * 10).toLocaleString('ko-KR'); $('distance').textContent = (total / 200).toFixed(2) + ' km';
  const days = new Set(records.map(r => day(new Date(r.time))));
  let cursor = new Date(day() + 'T12:00:00+09:00'), streak = 0;
  if (!days.has(day(cursor))) cursor.setTime(cursor.getTime() - 86400000);
  while (days.has(day(cursor))) { streak++; cursor.setTime(cursor.getTime() - 86400000); }
  $('streak').textContent = streak; $('badge').textContent = streak >= 3 ? '🌱 3일 연속 실천 배지 획득!' : '3일 연속 실천으로 새싹 배지 받기';
  const today = new Date(day() + 'T00:00:00+09:00'); const weekday = new Date(day() + 'T00:00:00Z').getUTCDay();
  const monday = today.getTime() - ((weekday + 6) % 7) * 86400000;
  const count = records.filter(r => r.time >= monday && r.time < monday + 7 * 86400000).length;
  $('challenge-text').textContent = `이번 주 ${count} / 5회`; $('challenge-percent').textContent = Math.min(100, count * 20) + '%'; $('challenge-progress').value = Math.min(5, count);
  $('challenge-message').textContent = count >= 5 ? '🏅 초록 습관 배지 획득! 이번 주의 목표를 달성했어요.' : '기록 5회 달성 시 초록 습관 배지를 받아요.';
  $('history').replaceChildren();
  if (!records.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = '🌱 아직 기록이 없어요. 첫 실천을 남겨 보세요.'; $('history').append(li); }
  records.slice().reverse().forEach(r => { const a = ACTIONS[r.action], li = document.createElement('li'), icon = document.createElement('span'), content = document.createElement('div'), date = document.createElement('small'), value = document.createElement('strong'); icon.textContent = a.icon; content.textContent = `${a.name} · ${r.quantity}회${r.photo ? ' · 사진 첨부' : ''}`; date.textContent = new Intl.DateTimeFormat('ko-KR', {timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'}).format(new Date(r.time)); content.append(date); value.textContent = `−${(a.factor * r.quantity).toLocaleString('ko-KR')}g`; li.append(icon, content, value); $('history').append(li); });
}
$('action-form').addEventListener('submit', event => { event.preventDefault(); const quantity = Number($('quantity').value), action = new FormData(event.currentTarget).get('action'); if (!ACTIONS[action] || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) return; if (save([...records, { action, quantity, time: Date.now(), photo: Boolean($('photo').files.length) }])) { toast('실천이 기록되었어요. 10포인트를 받았습니다!'); $('photo').value = ''; $('photo-preview').hidden = true; if (photoUrl) URL.revokeObjectURL(photoUrl); $('quantity').value = '1'; } });
$('photo').addEventListener('change', () => { if (photoUrl) URL.revokeObjectURL(photoUrl); const file = $('photo').files[0]; $('photo-preview').hidden = true; if (!file) return; if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) { $('photo').value = ''; toast('10MB 이하 이미지 파일을 선택해 주세요.'); return; } photoUrl = URL.createObjectURL(file); $('photo-preview').querySelector('img').src = photoUrl; $('photo-preview').hidden = false; });
$('sample').addEventListener('click', () => { $('barcode').value = '8800000000001'; $('barcode').focus(); });
$('product-form').addEventListener('submit', e => { e.preventDefault(); const sample = $('barcode').value.trim() === '8800000000001'; const result = $('product-result'); result.hidden = false; result.className = 'result' + (sample ? '' : ' unknown'); result.textContent = sample ? '✓ 샘플 DB 일치 · 가상 제품 “초록 주방세제” / 환경표지 인증 예시. 실제 제품·인증 자료가 아닌 시연 데이터입니다.' : '확인 불가 · 시연 DB에서 일치하는 제품을 찾지 못했어요. 인증서와 인증기관의 공식 자료를 확인해 주세요. 대안으로 공식 인증이 확인된 동종 제품을 찾아보세요.'; });
$('reset').addEventListener('click', () => { if (records.length && confirm('이 브라우저의 실천 기록과 포인트를 모두 삭제할까요?')) { if (save([])) toast('기록이 초기화되었습니다.'); } });
window.addEventListener('storage', e => { if (e.key === KEY) location.reload(); });
render();
