const scenes = [...document.querySelectorAll('.scene')];
const toast = document.querySelector('#toast');
const heartCount = document.querySelector('#heart-count');
const secretNote = document.querySelector('#secret-note');
const toBouquet = document.querySelector('#to-bouquet');
const petalCount = document.querySelector('#petal-count');
const petalWord = document.querySelector('#petal-word');
const bouquetReveal = document.querySelector('#bouquet-reveal');
const toPause = document.querySelector('#to-pause');
const petalField = document.querySelector('#petal-field');

function showScene(id) {
  const next = document.querySelector(`#${id}`);
  if (!next) return;

  scenes.forEach((scene) => {
    scene.hidden = scene !== next;
    scene.classList.toggle('is-active', scene === next);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
  next.querySelector('button, [tabindex]')?.focus({ preventScroll: true });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.setTimeout(() => toast.classList.remove('is-visible'), 1800);
}

document.querySelectorAll('[data-go]').forEach((button) => {
  button.addEventListener('click', () => showScene(button.dataset.go));
});

document.querySelectorAll('.catch-heart').forEach((heart) => {
  heart.addEventListener('click', () => {
    if (heart.classList.contains('is-caught')) return;

    heart.classList.add('is-caught');
    heart.disabled = true;
    const caught = document.querySelectorAll('.catch-heart.is-caught').length;
    heartCount.textContent = caught;
    makeBurst(heart.getBoundingClientRect(), '♥');

    if (caught === 3) {
      secretNote.hidden = false;
      toBouquet.disabled = false;
      showToast('Все сердечки у Софы. Логично.');
    }
  });
});

document.querySelectorAll('.bouquet-petal').forEach((petal) => {
  petal.addEventListener('click', () => {
    petalWord.textContent = petal.dataset.word;
    if (petal.classList.contains('is-open')) return;

    petal.classList.add('is-open');
    petal.setAttribute('aria-label', petal.dataset.word);
    const opened = document.querySelectorAll('.bouquet-petal.is-open').length;
    petalCount.textContent = opened;
    makeBurst(petal.getBoundingClientRect(), '✦');

    if (opened === 5) {
      bouquetReveal.hidden = false;
      toPause.disabled = false;
      showToast('Всё это — для тебя');
    }
  });
});

const giftBox = document.querySelector('#gift-box');
const giftOpened = document.querySelector('#gift-opened');

giftBox.addEventListener('click', () => {
  if (giftBox.classList.contains('is-open')) return;
  giftBox.classList.add('is-open');
  giftBox.setAttribute('aria-expanded', 'true');
  giftOpened.hidden = false;
  makeBurst(giftBox.getBoundingClientRect(), '✦');
});

const cards = [...document.querySelectorAll('.postcard')];
const dots = [...document.querySelectorAll('.card-dots span')];
const nextCard = document.querySelector('#next-card');
const photosLabel = document.querySelector('#photos-label');
const rereadCards = document.querySelector('#reread-cards');
let cardIndex = 0;

function showCard(index) {
  cards[cardIndex].hidden = true;
  cards[cardIndex].classList.remove('is-current');
  cardIndex = index;
  cards[cardIndex].hidden = false;
  cards[cardIndex].classList.add('is-current');
  dots.forEach((dot, index) => dot.classList.toggle('is-active', index === cardIndex));
  const isLast = cardIndex === cards.length - 1;
  photosLabel.hidden = !isLast;
  rereadCards.hidden = !isLast;
  nextCard.title = isLast ? photosLabel.textContent : 'Следующая открытка';
  nextCard.setAttribute('aria-label', nextCard.title);
}

nextCard.addEventListener('click', () => {
  if (cardIndex === cards.length - 1) {
    showScene('memories');
    return;
  }
  showCard(cardIndex + 1);
});

rereadCards.addEventListener('click', () => {
  showCard(0);
  nextCard.focus();
});

document.querySelector('#restart').addEventListener('click', () => {
  window.location.reload();
});

function makeBurst(rect, symbol) {
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const colors = ['#f47cae', '#ff9a7c', '#ffd774', '#5a9f83'];

  for (let index = 0; index < 9; index += 1) {
    const piece = document.createElement('span');
    const angle = (Math.PI * 2 * index) / 9;
    const distance = 28 + Math.random() * 38;
    piece.textContent = symbol;
    piece.style.cssText = `
      position: fixed; z-index: 30; left: ${x}px; top: ${y}px; pointer-events: none;
      color: ${colors[index % colors.length]}; font-size: ${12 + Math.random() * 9}px;
      transition: transform 520ms cubic-bezier(.2,.8,.2,1), opacity 520ms ease;
    `;
    document.body.append(piece);
    requestAnimationFrame(() => {
      piece.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) rotate(${index * 45}deg)`;
      piece.style.opacity = '0';
    });
    window.setTimeout(() => piece.remove(), 560);
  }
}

for (let index = 0; index < 17; index += 1) {
  const petal = document.createElement('span');
  petal.className = 'float-petal';
  petal.textContent = index % 3 === 0 ? '✦' : '♥';
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.setProperty('--delay', `${-Math.random() * 16}s`);
  petal.style.setProperty('--duration', `${13 + Math.random() * 12}s`);
  petal.style.setProperty('--sway', `${-80 + Math.random() * 160}px`);
  petal.style.fontSize = `${9 + Math.random() * 12}px`;
  petalField.append(petal);
}

document.querySelectorAll('.memory-photo img').forEach((image) => {
  image.addEventListener('load', () => image.parentElement.classList.add('is-loaded'));
  image.addEventListener('error', () => image.remove());
});

const vlogShell = document.querySelector('#vlog-shell');
const youtubeVideoId = window.siteMedia?.youtubeVideoId?.trim();

if (/^[A-Za-z0-9_-]{11}$/.test(youtubeVideoId)) {
  const vlog = document.createElement('iframe');
  vlog.src = `https://www.youtube-nocookie.com/embed/${youtubeVideoId}?rel=0&modestbranding=1`;
  vlog.title = 'Мини-влог о создании букета';
  vlog.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  vlog.allowFullscreen = true;
  vlog.referrerPolicy = 'strict-origin-when-cross-origin';
  vlogShell.append(vlog);
  vlogShell.classList.add('is-loaded');
}

if (window.lucide) {
  window.lucide.createIcons({ attrs: { 'stroke-width': 2.4 } });
}
