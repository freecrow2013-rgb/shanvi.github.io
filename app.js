const $ = selector => document.querySelector(selector);
const cards = [...document.querySelectorAll('.grid button')];
const slide = $('.slide'), photo = $('#photo'), modal = $('#viewer');
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? {matches:true};
let index = 0, current = 0;
const collection = [photo.cloneNode(), ...cards.map(card => card.querySelector('img'))];
const wrap = n => (n + cards.length) % cards.length;
function swap(target, n) {
  const img = target === photo ? collection[n] : cards[n].querySelector('img');
  if (target === photo && !reduced.matches) {
    $('.ghost')?.remove();
    const ghost = target.cloneNode();
    ghost.removeAttribute('id');
    ghost.className = 'ghost';
    ghost.alt = '';
    target.after(ghost);
    ghost.addEventListener('animationend', () => ghost.remove(), {once:true});
    setTimeout(() => ghost.remove(), 950);
  }
  target.src = img.src;
  target.alt = img.alt;
  if (!reduced.matches) target.animate?.([{transform:'scale(1.055)'},{transform:'scale(1)'}],
    {duration:1050,easing:'cubic-bezier(.15,.65,.25,1)'});
}
function step(delta) {
  index = (index + delta + collection.length) % collection.length;
  swap(photo, index);
  $('#num').textContent = String(index + 1).padStart(2,'0');
  $('em').style.setProperty('--pos', (index * 100) + '%');
}
function show(n) {
  current = wrap(n);
  swap($('#viewer img'),current);
  $('#caption').textContent = cards[current].textContent;
  if (!modal.open) modal.showModal();
}
function browse(root, selector, go) {
  root.querySelectorAll(selector).forEach((btn,i) => btn.onclick = () => go(i ? 1 : -1));
  root.addEventListener('keydown', e => {
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      go(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let start;
  root.addEventListener('touchstart', e => {start = e.touches.length === 1 ? e.touches[0] : null}, {passive:true});
  root.addEventListener('touchend', e => {
    if (!start) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(start.clientY - e.changedTouches[0].clientY)*1.5)) go(Math.sign(dx));
    start = null;
  });
}
browse(slide,'.controls button',step);
browse(modal,'.bar button',delta => show(current + delta));
cards.forEach((card,i) => card.onclick = () => show(i));
$('#enlarge').onclick = () => $('#code').showModal();
document.querySelectorAll('dialog').forEach(box => {
  box.querySelector('.close').onclick = () => box.close();
  box.onclick = e => {
    if(e.target === box) {
      const r = box.getBoundingClientRect();
      if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
    }
  };
});
$('.choose').onclick = () => {
  modal.close();
  const field = $('textarea');
  const line = 'Мне понравился букет «' + $('#caption').textContent + '».';
  if (!field.value.includes(line) && line.length + field.value.length < field.maxLength) field.value = (line + '\n' + field.value).slice(0,field.maxLength);
  field.dispatchEvent(new Event('input'));
};
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if(entry.isIntersecting) {
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('#works h2,.grid button,#about>*,#contact>*').forEach(el => {
    el.classList.add('reveal');
    if(el.getBoundingClientRect().top > innerHeight) el.classList.add('waiting');
    observer.observe(el);
  });
}
const form = document.querySelector('form');
const message = form.elements.message;
message.oninput = () => message.setCustomValidity(message.value.trim() ? '' : 'Введите сообщение');
form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const body = data.get('person') + '\n' + data.get('email') + '\n\n' + data.get('message');
  form.querySelector('p').textContent = 'Отправьте письмо в почтовой программе. Если она не открылась, напишите на hello@alstra.example.';
  location.href = 'mailto:hello@alstra.example?subject=' + encodeURIComponent('Заказ букета') + '&body=' + encodeURIComponent(body);
};
