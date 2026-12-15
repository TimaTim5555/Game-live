const intro = document.querySelector('.game-intro');
const introMotion = matchMedia('(prefers-reduced-motion: reduce)');

function removeIntro() {
  intro.remove();
  document.removeEventListener('keydown', skipIntro);
}
function skipIntro(event) {
  if (event.key !== 'Escape' && event.key !== 'Tab') return;
  document.documentElement.classList.add('game-interrupted');
  removeIntro();
}

if (introMotion.matches) {
  removeIntro();
} else {
  document.addEventListener('keydown', skipIntro);
  intro.addEventListener('animationend', event => {
    if (event.animationName === 'game-intro-exit') removeIntro();
  });
  introMotion.addEventListener('change', removeIntro, { once: true });
}

const scene = document.querySelector('.masthead');
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const pointerTarget = { x: 0, y: 0 };
const pointerPosition = { x: 0, y: 0 };
let sceneFrame = 0;

function drawScene() {
  sceneFrame = 0;
  pointerPosition.x += (pointerTarget.x - pointerPosition.x) * .12;
  pointerPosition.y += (pointerTarget.y - pointerPosition.y) * .12;
  const settled = Math.max(
    Math.abs(pointerPosition.x - pointerTarget.x),
    Math.abs(pointerPosition.y - pointerTarget.y)
  ) < .001;
  if (settled) Object.assign(pointerPosition, pointerTarget);
  for (const [layer, x, y] of [['bg', 76, 46], ['prisms', -43, 27], ['floor', 15, -9]]) {
    scene.style.setProperty('--scene-' + layer + '-x', pointerPosition.x * x + 'px');
    scene.style.setProperty('--scene-' + layer + '-y', pointerPosition.y * y + 'px');
  }
  if (!settled) sceneFrame = requestAnimationFrame(drawScene);
}

scene.addEventListener('pointermove', event => {
  if (!pointerMotion.matches || event.pointerType !== 'mouse') return;
  const box = scene.getBoundingClientRect();
  pointerTarget.x = (event.clientX - box.left) / box.width * 2 - 1;
  pointerTarget.y = (event.clientY - box.top) / box.height * 2 - 1;
  if (!sceneFrame) sceneFrame = requestAnimationFrame(drawScene);
}, { passive: true });

function resetScene() {
  pointerTarget.x = 0;
  pointerTarget.y = 0;
  if (!sceneFrame) sceneFrame = requestAnimationFrame(drawScene);
}
scene.addEventListener('pointerleave', resetScene);
pointerMotion.addEventListener('change', resetScene);
