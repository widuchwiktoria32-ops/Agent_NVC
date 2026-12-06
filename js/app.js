// Edytuj treści w tym obiekcie, aby dodać, usunąć lub zmienić cytaty i hasło.
const pageContent = {
  jackalQuotes: [
    'Zamknij się w końcu! Ciągle mi przerywasz!',
    'Nigdy nie można na tobie polegać!',
    'Jesteś samolubny! Nigdy mi nie pomagasz!',
  ],
  giraffeQuotes: [
    'Jest mi trudno, kiedy mi przerywasz. Chciałabym dokończyć swoją wypowiedź.',
    'Jest mi przykro, że nie dotrzymałeś obietnicy. Zależy mi na tym, żebyśmy mogli sobie ufać.',
    'Czuję się przeciążona, kiedy zostaję z tym sama. Czy możesz mi pomóc?',
  ],
  slogan: 'Za każdym krzykiem kryje się jakaś potrzeba.',
};

function renderBubbles(container, quotes) {
  container.replaceChildren();
  const bubbles = quotes.map((quote, index) => {
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    if (container.id === 'giraffe-quotes' && index === 1) {
      bubble.classList.add('bubble--move-right');
    }
    const text = document.createElement('span');
    text.className = 'bubble__text';
    text.textContent = quote;
    bubble.append(text);
    bubble.style.setProperty('--bubble-delay', `${index * 65}ms`);
    container.append(bubble);
    fitBubbleText(bubble);
    return bubble;
  });
  return bubbles;
}

function fitBubbleText(bubble) {
  const text = bubble.querySelector('.bubble__text');
  if (!text) return;

  const minSize = window.matchMedia('(max-width: 600px)').matches ? 16 : 18;
  let size = Number.parseFloat(getComputedStyle(bubble).fontSize);
  text.style.fontSize = `${size}px`;
  while (text.scrollHeight > text.clientHeight + 1 && size > minSize) {
    size -= 1;
    text.style.fontSize = `${size}px`;
  }
}

// Losuje kolejność i rozmieszczenie dymków w obu sekcjach.
function arrangeBubbles(container) {
  const bubbles = [...container.children];
  const isMobile = window.matchMedia('(max-width: 1024px)').matches;
  const jackalAnchors = [[23, 22], [77, 50], [27, 78]];
  const giraffeAnchors = [[75, 22], [20, 50], [70, 78]];
  const anchors = (container.id === 'jackal-quotes' ? jackalAnchors : giraffeAnchors)
    .map((anchor) => [...anchor]);

  for (let index = anchors.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [anchors[index], anchors[swap]] = [anchors[swap], anchors[index]];
  }

  bubbles.forEach((bubble, index) => {
    bubble.style.order = String(index);
    if (isMobile) {
      bubble.style.left = '';
      bubble.style.top = '';
      return;
    }

    const [anchorX, anchorY] = anchors[index];
    const jitterX = (Math.random() * 2 - 1) * 2.5;
    const jitterY = (Math.random() * 2 - 1) * 2;
    bubble.style.left = `${anchorX + jitterX}%`;
    bubble.style.top = `${anchorY + jitterY}%`;
  });
}

function layout() {
  document.querySelectorAll('.bubble-field').forEach(arrangeBubbles);
  document.querySelectorAll('.bubble').forEach(fitBubbleText);
}

function initializeMotion() {
  const targets = document.querySelectorAll(
    '.voice__portrait, .voice__heading-art, .bubble, .giraffe-scene, .slogan',
  );
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  targets.forEach((element) => observer.observe(element));
}

function initializeParallax() {
  const texture = document.querySelector('.page-texture');
  if (!texture || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let queued = false;
  const update = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(() => {
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      const maxTravel = window.innerHeight * (mobile ? 0.08 : 0.2);
      const speed = mobile ? 0.015 : 0.035;
      const offset = Math.min(window.scrollY * speed, maxTravel);
      texture.style.setProperty('--parallax-y', `${-offset}px`);
      queued = false;
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

document.querySelector('#slogan').alt = pageContent.slogan;
const jackalQuoteField = document.querySelector('#jackal-quotes');
if (jackalQuoteField) renderBubbles(jackalQuoteField, pageContent.jackalQuotes);
const giraffeQuoteField = document.querySelector('#giraffe-quotes');
if (giraffeQuoteField) renderBubbles(giraffeQuoteField, pageContent.giraffeQuotes);

window.addEventListener('resize', layout);
window.addEventListener('load', layout, { once: true });
layout();
initializeMotion();
initializeParallax();
