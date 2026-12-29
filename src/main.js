import { getCurrentWindow } from '@tauri-apps/api/window';
import { PhysicalPosition } from '@tauri-apps/api/dpi';

const appWindow = getCurrentWindow();
const stage = document.getElementById('stage');
const pet = document.getElementById('pet');
const menu = document.getElementById('menu');

const POSES = {
  sit: '/assets/sitting_front.webp',
  sitSide: '/assets/sitting_three_quarter.webp',
  curious: '/assets/curious_head_tilt.webp',
  happy: '/assets/happy_eyes_closed.webp',
  groom: '/assets/grooming_or_idle.webp',
  lie: '/assets/lying_alert.webp',
  sleep: '/assets/sleep_curled.webp',
  paw: '/assets/paw_up_play.webp',
  walk: '/assets/walking.webp',
  back: '/assets/back_view.webp'
};

const IDLE_POOL = ['sit', 'sitSide', 'curious', 'happy', 'groom', 'lie'];
const SLEEP_AFTER_MS = 180000;

let mode = 'idle';
let walkTimer = null;
let idleTimer = null;
let sleepTimer = null;
let lastInteract = Date.now();

// 预加载所有姿势，避免切换时闪白
Object.values(POSES).forEach((src) => {
  const img = new Image();
  img.src = src;
});

function setFlip(flipped) {
  stage.classList.toggle('flip', flipped);
}

function setPose(key, { flipped = false } = {}) {
  pet.classList.remove('hop', 'sleep');
  pet.src = POSES[key];
  setFlip(flipped);
}

function playHop() {
  pet.classList.remove('hop');
  void pet.offsetWidth;
  pet.classList.add('hop');
  setTimeout(() => pet.classList.remove('hop'), 600);
}

function clearTimers() {
  if (walkTimer) clearInterval(walkTimer);
  if (idleTimer) clearTimeout(idleTimer);
  if (sleepTimer) clearTimeout(sleepTimer);
  walkTimer = idleTimer = sleepTimer = null;
}

function scheduleSleep() {
  if (sleepTimer) clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => {
    if (mode === 'walk') return;
    mode = 'sleep';
    pet.classList.add('sleep');
    setPose('sleep');
  }, SLEEP_AFTER_MS);
}

function scheduleNext() {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (mode === 'sleep') return;
    if (Math.random() < 0.35) {
      startWalk();
    } else {
      mode = 'idle';
      const next = IDLE_POOL[Math.floor(Math.random() * IDLE_POOL.length)];
      setPose(next, { flipped: Math.random() < 0.35 });
      scheduleNext();
    }
  }, 7000 + Math.random() * 7000);
}

function wake() {
  lastInteract = Date.now();
  if (mode === 'sleep') {
    mode = 'idle';
    setPose('sit');
    scheduleNext();
  }
  scheduleSleep();
}

function startWalk() {
  if (mode === 'walk') return;
  mode = 'walk';
  setPose('walk');
  const dir = Math.random() < 0.5 ? 1 : -1;
  setFlip(dir < 0);
  let steps = 0;
  const maxSteps = 70 + Math.floor(Math.random() * 70);
  walkTimer = setInterval(async () => {
    steps += 1;
    try {
      const pos = await appWindow.outerPosition();
      await appWindow.setPosition(new PhysicalPosition(pos.x + dir * 3, pos.y));
    } catch (err) {
      // 忽略单次移动失败，避免桌宠卡死
    }
    if (steps >= maxSteps) {
      clearInterval(walkTimer);
      walkTimer = null;
      mode = 'idle';
      setPose(IDLE_POOL[Math.floor(Math.random() * IDLE_POOL.length)], { flipped: Math.random() < 0.5 });
      scheduleNext();
    }
  }, 45);
}

function doAction(action) {
  wake();
  clearTimers();
  switch (action) {
    case 'sit':
      mode = 'idle';
      setPose('sit');
      break;
    case 'walk':
      startWalk();
      break;
    case 'sleep':
      mode = 'sleep';
      pet.classList.add('sleep');
      setPose('sleep');
      break;
    case 'paw':
      mode = 'idle';
      setPose('paw');
      playHop();
      setTimeout(() => {
        if (mode === 'idle') {
          setPose('sit');
          scheduleNext();
        }
      }, 1600);
      break;
    case 'hide':
      appWindow.hide();
      return;
    case 'quit':
      appWindow.close();
      return;
    default:
      break;
  }
  if (action !== 'sleep') scheduleNext();
  scheduleSleep();
}

pet.addEventListener('pointerdown', (e) => {
  if (e.button === 0) appWindow.startDragging().catch(() => {});
});

pet.addEventListener('dblclick', () => {
  doAction('paw');
});

document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  menu.classList.toggle('show');
});

document.addEventListener('pointerdown', (e) => {
  if (!menu.contains(e.target)) menu.classList.remove('show');
});

menu.addEventListener('click', (e) => {
  const action = e.target.dataset.a;
  menu.classList.remove('show');
  if (action) doAction(action);
});

document.addEventListener('pointermove', () => {
  if (Date.now() - lastInteract > 15000) wake();
});

setPose('sit');
scheduleNext();
scheduleSleep();
