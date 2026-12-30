import { answer } from './knowledge.js';

const launcher = document.getElementById('ask-istra');
const dialog = document.createElement('dialog');
dialog.id = 'istra-guide';
dialog.lang = 'zh-CN';
dialog.setAttribute('aria-labelledby', 'guide-title');
dialog.innerHTML = `
  <header class="ig-head">
    <div class="ig-portrait"><img src="./images/istra.webp" alt=""></div>
    <div class="ig-heading"><h2 id="guide-title">问问 Istra</h2><p>本地资料问答 · 刷新即清空</p></div>
    <button type="button" class="ig-reset" aria-label="清空问答" title="清空问答">清空</button>
    <button type="button" class="ig-close" aria-label="关闭问答">×</button>
  </header>
  <div class="ig-scroll" tabindex="0" aria-label="站内问答">
    <div class="ig-history" role="log" aria-live="polite" aria-relevant="additions"></div>
    <div class="ig-options" aria-label="推荐问题"></div>
  </div>
  <form class="ig-form">
    <input type="text" aria-label="输入问题" name="question" maxlength="180" autocomplete="off" placeholder="问我项目、经历或联系方式…" enterkeyhint="send">
    <button type="submit" disabled>发送</button>
  </form>`;
document.body.appendChild(dialog);
const find = s => dialog.querySelector(s);
const log = find('.ig-history'), options = find('.ig-options'), view = find('.ig-scroll');
const input = find('input'), submit = find('[type=submit]');
let topic = '';
let lastVoice = null;
let unlock = '';
const setButton = () => { submit.disabled = !input.value.trim(); };
function node(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  return el;
}
function suggest(items) {
  options.replaceChildren();
  for (const text of items) {
    const button = node('button', 'ig-question', text);
    button.type = 'button';
    button.addEventListener('click', () => ask(text));
    options.append(button);
  }
}
function stopReading() {
  if (!lastVoice) return;
  lastVoice = null;
  speechSynthesis.cancel();
  dialog.querySelectorAll('.ig-speak').forEach(b => b.textContent = '朗读');
}
// Only offer installed, on-device voices. No microphone or cloud requests.
function addVoice(row, text) {
  if (!('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window)) return;
  const language = /[\u4e00-\u9fff]/.test(text) ? 'zh' : 'en';
  const voice = speechSynthesis.getVoices().find(v => v.localService && v.lang.startsWith(language));
  if (!voice) return;
  const button = node('button','ig-speak','朗读');
  button.addEventListener('click', () => {
    const wasActive = lastVoice === button;
    stopReading();
    if (wasActive) return;
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    lastVoice = button;
    button.textContent = '停止朗读';
    speech.onend = speech.onerror = () => {
      if (lastVoice === button) { lastVoice = null; button.textContent = '朗读'; }
    };
    speechSynthesis.speak(speech);
  });
  row.append(button);
}
function reset() {
  stopReading();
  topic = '';
  input.value = '';
  setButton();
  log.replaceChildren(node('p','ig-greeting','你好，我是 Istra。想先了解 DANNY，还是看看他做过的项目？'));
  suggest(['有哪些项目？', '你擅长什么？', '怎么联系？']);
  find('.ig-reset').hidden = true;
  view.scrollTop = 0;
}
function jump(id) {
  const target = document.getElementById(id);
  if (!target || !target.matches('main section')) return;
  dialog.addEventListener('close', () => {
    const heading = target.querySelector('h1,h2');
    if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
    target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }, {once:true});
  dialog.close();
}
function ask(value) {
  const question = value.trim().slice(0,180);
  if (!question) return;
  stopReading();
  const result = answer(question,topic);
  topic = result.topic;
  const pair = node('div','ig-pair','');
  const q = node('p','ig-user',question);
  const response = node('div','ig-response','');
  response.append(node('p','ig-answer',result.text));
  const actions = node('div','ig-links','');
  if (result.section && result.topic !== 'unknown') {
    const link = node('button', 'ig-jump',result.label + ' ↗');
    link.addEventListener('click',()=>jump(result.section));
    actions.append(link);
  }
  addVoice(actions,result.text);
  response.append(actions);
  pair.append(q,response);
  log.append(pair);
  while (log.childElementCount>10) log.firstElementChild.remove();
  suggest(result.suggestions);
  find('.ig-reset').hidden = false;
  input.value = '';
  setButton();
  if (matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
  else input.blur();
  requestAnimationFrame(()=>{
    view.scrollTop = Math.max(0, Math.min(pair.offsetTop-12,view.scrollHeight-view.clientHeight));
  });
}
function fitKeyboard() {
  if (!dialog.open || !window.visualViewport) return;
  dialog.style.setProperty('--guide-height', visualViewport.height+'px');
  dialog.style.setProperty('--guide-top', visualViewport.offsetTop+'px');
}
input.addEventListener('input',setButton);
input.addEventListener('keydown',e=>{ if ((e.isComposing || e.keyCode===229) && e.key==='Enter') e.preventDefault(); });
find('form').addEventListener('submit', e=>{ e.preventDefault(); ask(input.value); });
find('.ig-close').addEventListener('click',()=>dialog.close());
find('.ig-reset').addEventListener('click',()=>{reset(); input.focus({preventScroll:true});});
dialog.addEventListener('click',e=>{
  if (e.target !== dialog) return;
  const b = dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close();
});
dialog.addEventListener('close',()=>{
  stopReading();
  document.documentElement.style.overflow = unlock;
  document.body.classList.remove('guide-open');
  document.dispatchEvent(new Event('istra:guide'));
  launcher.focus({preventScroll:true});
});
window.visualViewport?.addEventListener('resize',fitKeyboard);
window.visualViewport?.addEventListener('scroll',fitKeyboard);
reset();
launcher.setAttribute('aria-controls',dialog.id);
launcher.addEventListener('click',()=>{
  if (dialog.open) return;
  unlock = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  document.body.classList.add('guide-open');
  document.dispatchEvent(new Event('istra:guide'));
  dialog.showModal();
  fitKeyboard();
  if (matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
  else find('.ig-close').focus({preventScroll:true});
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
});
if (typeof dialog.showModal === 'function') launcher.hidden = false;
