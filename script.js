const card = document.getElementById('idCard');
const flipState = document.getElementById('flipState');
let flipped = false;

function flipCard() {
  flipped = !flipped;
  card.classList.toggle('is-flipped', flipped);
  flipState.textContent = flipped ? 'REVERSE SIDE' : 'FRONT SIDE';
  card.setAttribute('aria-label', `Flip identity card. Currently showing ${flipped ? 'back' : 'front'}.`);
  card.querySelector('.card-front').setAttribute('aria-hidden', String(flipped));
  card.querySelector('.card-back').setAttribute('aria-hidden', String(!flipped));
}

card.addEventListener('click', flipCard);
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
