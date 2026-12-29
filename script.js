const card = document.getElementById('idCard');
const flipState = document.getElementById('flipState');
let flipped = false;

function flipCard() {
  flipped = !flipped;
  card.classList.toggle('is-flipped', flipped);
  card.style.transform = ''; 
  flipState.textContent = flipped ? 'REVERSE SIDE' : 'FRONT SIDE';
  card.setAttribute('aria-label', `Flip identity card. Currently showing ${flipped ? 'back' : 'front'}.`);
  card.querySelector('.card-front').setAttribute('aria-hidden', String(flipped));
  card.querySelector('.card-back').setAttribute('aria-hidden', String(!flipped));
}

card.addEventListener('click', flipCard);

// Subtle pointer tilt gives the glass card depth without affecting touch users.
const cardWrap = document.getElementById('cardWrap');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (cardWrap && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  cardWrap.addEventListener('pointermove', (event) => {
    if (flipped) return;
    const rect = cardWrap.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`;
  });
  cardWrap.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
}
card.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    flipCard();
  }
});

function updateClock() {
  document.getElementById('clock').textContent = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).format(new Date());
}
updateClock();
setInterval(updateClock, 1000);
document.getElementById('year').textContent = new Date().getFullYear();
