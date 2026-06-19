const THRESHOLD = 200;
const MAX_GROW = 3;
const YES_GROW_STEP = 0.5;
const MARGIN = 20;
const MIN_DIST_FROM_MOUSE = 220;

let yesGrowCount = 0;
let mouseWasNear = false;

function showStep(n) {
  document.querySelectorAll('.step').forEach((step) => {
    step.classList.remove('active');
  });
  const target = document.getElementById(`step-${n}`);
  if (target) {
    target.classList.add('active');
  }
  noBtn.style.display = n === 3 ? '' : 'none';
  if (n === 3) {
    resetChoiceButtons();
  }
}

function resetChoiceButtons() {
  yesGrowCount = 0;
  mouseWasNear = false;
  yesBtn.style.transform = '';
  noBtn.style.transform = '';

  requestAnimationFrame(() => {
    const yesRect = yesBtn.getBoundingClientRect();
    const noW = noBtn.offsetWidth;
    const noH = noBtn.offsetHeight;
    noBtn.style.left = `${yesRect.right + 32}px`;
    noBtn.style.top = `${yesRect.top + (yesRect.height - noH) / 2}px`;
  });
}

function growYes() {
  if (yesGrowCount < MAX_GROW) {
    yesGrowCount++;
    yesBtn.style.transform = `scale(${1 + yesGrowCount * YES_GROW_STEP})`;
  }
}

function dodgeNo(mouseX, mouseY) {
  const btnW = noBtn.offsetWidth;
  const btnH = noBtn.offsetHeight;
  const maxLeft = window.innerWidth - btnW - MARGIN;
  const maxTop = window.innerHeight - btnH - MARGIN;

  let newLeft;
  let newTop;
  let dist;
  let attempts = 0;

  do {
    newLeft = MARGIN + Math.random() * (maxLeft - MARGIN);
    newTop = MARGIN + Math.random() * (maxTop - MARGIN);
    const cx = newLeft + btnW / 2;
    const cy = newTop + btnH / 2;
    dist = Math.hypot(cx - mouseX, cy - mouseY);
    attempts++;
  } while (dist < MIN_DIST_FROM_MOUSE && attempts < 50);

  if (dist < MIN_DIST_FROM_MOUSE) {
    newLeft = mouseX < window.innerWidth / 2 ? maxLeft : MARGIN;
    newTop = mouseY < window.innerHeight / 2 ? maxTop : MARGIN;
  }

  noBtn.style.left = `${newLeft}px`;
  noBtn.style.top = `${newTop}px`;
  growYes();
}

document.querySelectorAll('.btn-next').forEach((btn) => {
  btn.addEventListener('click', () => {
    showStep(parseInt(btn.dataset.next, 10));
  });
});

document.getElementById('btn-yes').addEventListener('click', () => {
  showStep(4);
});

const yesBtn = document.getElementById('btn-yes');
const noBtn = document.getElementById('btn-no');

noBtn.style.display = 'none';

noBtn.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
});

noBtn.addEventListener('mousedown', (e) => {
  e.preventDefault();
  dodgeNo(e.clientX, e.clientY);
});

noBtn.addEventListener('pointerenter', (e) => {
  dodgeNo(e.clientX, e.clientY);
});

function isStep3Active() {
  return document.getElementById('step-3').classList.contains('active');
}

function handlePointer(x, y) {
  if (!isStep3Active()) return;

  const rect = noBtn.getBoundingClientRect();
  const btnCenterX = rect.left + rect.width / 2;
  const btnCenterY = rect.top + rect.height / 2;
  const dist = Math.hypot(btnCenterX - x, btnCenterY - y);

  if (dist < THRESHOLD) {
    if (!mouseWasNear) {
      dodgeNo(x, y);
    }
    mouseWasNear = true;
  } else {
    mouseWasNear = false;
  }
}

document.addEventListener('mousemove', (e) => {
  handlePointer(e.clientX, e.clientY);
});

document.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) {
    handlePointer(e.touches[0].clientX, e.touches[0].clientY);
  }
}, { passive: true });
