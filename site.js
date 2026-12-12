const projects = [
  { title: '銀財抓到手，財神跟我走', artifact: '招財金印', draft: '把接住金幣做成節奏遊戲。連續接中時，財神會跟上玩家的腳步，帶出下一段更快的節奏。' },
  { title: '渦輪增鴨', artifact: '渦輪靈鴨', draft: '一隻裝上渦輪的鴨子，靠短促加速穿過池塘障礙。先試做一條水道，看看加速和轉彎的時機能不能形成玩法。' },
  { title: '松鼠超人（落地）', artifact: '松果護符', draft: '從高處跳下後，在空中修正方向，試著落到不同大小的樹枝上。第一關可以專注在降落的手感。' },
  { title: '看不見的牆', artifact: '無形玉障', draft: '在一座看似空曠的房間裡，靠影子和聲音察覺牆的位置。每個關卡只改變一種能被觀察到的線索。' },
  { title: 'EchoMate 共鳴者', artifact: '共鳴玉珏', draft: '尋找與自己產生共鳴的人。原型可以從一首歌開始，讓人留下被打動的片段，再找到對同一段有感的人。' },
  { title: '百鬼夜行', artifact: '引路鬼燈', draft: '宵禁後，一列鬼影沿著街道前進。可以先從一盞引路燈試做，讓玩家用明暗改變隊伍的走向。' },
  { title: '山神歸來', artifact: '山神玉印', draft: '多年無人祭拜的山神回到故鄉，用一枚玉印喚醒山的記憶。先寫一幕，從村民第一次認出山神開始。' },
  { title: '魂幡', artifact: '招魂幡', draft: '每道靠近魂幡的魂魄都帶著一段未完的記憶。玩家要決定先聽誰的故事，再找出記憶之間的關係。' },
  { title: '抽鬼牌', artifact: '無面鬼牌', draft: '從對手手中抽一張牌，配對成功便能棄牌。可以先試少量鬼牌能力，看它們能否帶出猜測和誤導。' },
  { title: '你的目標是甚麼？', artifact: '定向羅盤', draft: '每天寫下一個方向，再把它拆成今天能做的一小步。回顧時只顯示自己選過的方向與採取的行動。' },
  { title: '繁星', artifact: '青銅星盤', draft: '用星點連出路線，在星群間找到可以停留的位置。第一個原型用幾顆星試驗不同連法會如何改變路徑。' },
  { title: '黑洞', artifact: '玄鐵環', draft: '靠近黑洞時，移動方向會被引力拉彎。先做一個小場景，測試玩家能否借力繞過障礙，再離開軌道。' },
  { title: '天劫', artifact: '引雷石', draft: '雷落下以前，地面會出現短暫的徵兆。試做三道連續雷劫，讓玩家觀察落點並選擇何時移動。' },
];

const drawButton = document.querySelector('#draw');
const deckCount = document.querySelector('#deck-count');
const stage = document.querySelector('#stage');
const rotor = document.querySelector('#rotor');
const cardPosition = document.querySelector('.card-position');
const pack = document.querySelector('#pack');
const tearSeal = document.querySelector('#tear-seal');
const faceArt = document.querySelector('#face-art');
const faceArtifact = document.querySelector('#face-artifact');
const faceTitle = document.querySelector('#face-title');
const draftPanel = document.querySelector('#draft');
const draftText = document.querySelector('#draft-text');
const revealStatus = document.querySelector('#reveal-status');
const hero = document.querySelector('#reveal');
const catalog = document.querySelector('#card-grid');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const duration = 1120;

let remaining = projects.map((_, index) => index);
let selected = null;
let revealing = false;
let tearProgress = 0;
let gesture = null;
let suppressSealClick = false;

function setArt(element, index) {
  const tile = index % 8;
  element.style.setProperty('--sheet', `url("assets/cards-${Math.floor(index / 8) + 1}.jpg")`);
  element.style.setProperty('--art-x', `${(tile % 4) * 100 / 3}%`);
  element.style.setProperty('--art-y', `${Math.floor(tile / 4) * 100}%`);
}

const galleryButtons = projects.map((project, index) => {
  const tile = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'catalog-card';
  const artwork = document.createElement('span');
  artwork.className = 'catalog-art';
  artwork.setAttribute('aria-hidden', 'true');
  setArt(artwork, index);

  const caption = document.createElement('span');
  caption.className = 'catalog-caption';
  const title = document.createElement('strong');
  title.textContent = project.title;
  const name = document.createElement('small');
  name.textContent = project.artifact;
  caption.append(title, name);
  button.append(artwork, caption);
  tile.append(button);
  catalog.append(tile);
  button.addEventListener('click', () => {
    if (revealing) return;
    hero.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
    drawButton.focus({ preventScroll: true });
    revealCard(index);
  });
  return button;
});

function paintCard(index) {
  const project = projects[index];
  setArt(faceArt, index);
  faceArtifact.textContent = project.artifact;
  faceTitle.textContent = project.title;
  faceTitle.classList.toggle('long-title', project.title.length > 9);
}

function updateDeckControls() {
  drawButton.textContent = remaining.length
    ? (stage.dataset.view === 'pack' ? '撕開卡包' : '再開一包')
    : '重新洗牌';
  deckCount.textContent = `牌堆剩下 ${remaining.length} 張`;
}

function completeReveal(index) {
  const project = projects[index];
  paintCard(index);
  stage.dataset.view = 'card';
  stage.dataset.form = 'face';
  if (selected !== null) galleryButtons[selected].removeAttribute('aria-current');
  selected = index;
  galleryButtons[selected].setAttribute('aria-current', 'true');
  remaining = remaining.filter(card => card !== index);
  draftText.textContent = project.draft;
  draftPanel.hidden = false;
  revealStatus.textContent = `已翻開 ${project.title}。`;
  updateDeckControls();
}

function setTear(value) {
  tearProgress = Math.max(0, Math.min(1, value));
  pack.style.setProperty('--tear-cut', `${tearProgress * 100}%`);
  pack.style.setProperty('--strip-rise', `${-4 * tearProgress}px`);
  pack.style.setProperty('--strip-offset', `${2 * tearProgress}px`);
  pack.style.setProperty('--strip-turn', `${22 * tearProgress}deg`);
}

function finishTear() {
  const start = performance.now();
  const initial = tearProgress;
  const tearTime = initial > .55 ? 140 : 320;
  return new Promise(resolve => {
    function frame(now) {
      const elapsed = Math.min((now - start) / tearTime, 1);
      setTear(initial + (1 - initial) * (1 - (1 - elapsed) ** 2));
      if (elapsed < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}

async function playPackOpening() {
  stage.dataset.opening = '';
  pack.dataset.tugging = '';
  await finishTear();
  delete pack.dataset.tugging;
  stage.dataset.misting = '';
  pack.dataset.released = '';
  stage.dataset.view = 'card';

  const extraction = cardPosition.animate([
    { opacity: 1, transform: 'translate(-50%, -30%) rotate(-6deg) scale(.84)' },
    { opacity: 1, transform: 'translate(-50%, -53%) rotate(-3deg) scale(1.015)', offset: .84 },
    { opacity: 1, transform: 'translate(-50%, -50%) rotate(-5deg) scale(1)' },
  ], { duration: 470, easing: 'cubic-bezier(.22,.7,.27,1)' });
  await extraction.finished;
  delete stage.dataset.opening;
}

async function playCardFlip(index) {
  const from = selected === null ? 0 : 180;
  const middle = selected === null ? 72 : 352;
  const end = selected === null ? 180 : 540;
  const openingAt = 480;
  let opening;
  const lift = cardPosition.animate([
    { transform: 'translate(-50%, -50%) rotate(-5deg)' },
    { transform: 'translate(-52%, -54%) rotate(-11deg) scale(.98)', offset: .29 },
    { transform: 'translate(-49%, -57%) rotate(1deg) scale(1.09)', offset: .59 },
    { transform: 'translate(-50%, -50%) rotate(-5deg)' },
  ], { duration, easing: 'cubic-bezier(.32,.1,.34,1)' });
  const closing = rotor.animate([
    { transform: `rotateY(${from}deg)` },
    { transform: `rotateY(${middle}deg)` },
  ], { duration: openingAt, easing: 'cubic-bezier(.52,.04,.6,1)', fill: 'forwards' });
  try {
    await closing.finished;
    paintCard(index);
    opening = rotor.animate([
      { transform: `rotateY(${middle}deg)` },
      { transform: `rotateY(${end + 7}deg)`, offset: .71 },
      { transform: `rotateY(${end}deg)` },
    ], { duration: duration - openingAt, easing: 'cubic-bezier(.19,.66,.31,1)', fill: 'forwards' });
    closing.cancel();
    await opening.finished;
  } finally {
    stage.dataset.form = 'face';
    closing.cancel();
    opening?.cancel();
    lift.cancel();
  }
}

async function revealCard(index, fromPack = false) {
  if (revealing || selected === index) return;
  if (reducedMotion.matches || typeof rotor.animate !== 'function') {
    completeReveal(index);
    return;
  }

  revealing = true;
  drawButton.setAttribute('aria-disabled', 'true');
  try {
    if (fromPack) {
      await playPackOpening();
    } else {
      stage.dataset.view = 'card';
    }
    stage.dataset.revealing = '';
    await playCardFlip(index);
  } finally {
    completeReveal(index);
    delete stage.dataset.opening;
    delete stage.dataset.misting;
    delete stage.dataset.revealing;
    drawButton.removeAttribute('aria-disabled');
    revealing = false;
  }
}

function preparePack() {
  if (selected !== null) galleryButtons[selected].removeAttribute('aria-current');
  selected = null;
  setTear(0);
  delete pack.dataset.released;
  delete pack.dataset.tugging;
  delete stage.dataset.form;
  stage.dataset.view = 'pack';
  draftPanel.hidden = true;
  if (!reducedMotion.matches && typeof pack.animate === 'function') {
    pack.animate([
      { opacity: 0, transform: 'translate(-50%, -43%) rotate(-7deg) scale(.97)' },
      { opacity: 1, transform: 'translate(-50%, -50%) rotate(-3deg) scale(1)' },
    ], { duration: 230, easing: 'ease-out' });
  }
  updateDeckControls();
}

function openPack() {
  if (revealing || !remaining.length || stage.dataset.view !== 'pack') return;
  const index = remaining[Math.floor(Math.random() * remaining.length)];
  revealCard(index, true);
}

tearSeal.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || revealing) return;
  suppressSealClick = false;
  gesture = { id: event.pointerId, x: event.clientX, distance: tearSeal.getBoundingClientRect().width };
  pack.dataset.tugging = '';
  tearSeal.setPointerCapture(event.pointerId);
});

tearSeal.addEventListener('pointermove', event => {
  if (event.pointerId !== gesture?.id) return;
  const distance = event.clientX - gesture.x;
  if (Math.abs(distance) > 6) suppressSealClick = true;
  setTear(distance / gesture.distance);
});

function endGesture(event, cancelled) {
  if (event.pointerId !== gesture?.id) return;
  if (!cancelled) setTear((event.clientX - gesture.x) / gesture.distance);
  gesture = null;
  delete pack.dataset.tugging;
  if (!cancelled && tearProgress >= .68) {
    drawButton.focus({ preventScroll: true });
    openPack();
  } else {
    setTear(0);
  }
}

tearSeal.addEventListener('pointerup', event => endGesture(event, false));
tearSeal.addEventListener('pointercancel', event => endGesture(event, true));
tearSeal.addEventListener('lostpointercapture', event => endGesture(event, true));
tearSeal.addEventListener('click', event => {
  if (event.detail > 0 && suppressSealClick) return;
  drawButton.focus({ preventScroll: true });
  openPack();
});

drawButton.addEventListener('click', () => {
  if (revealing) return;
  if (!remaining.length) {
    remaining = projects.map((_, index) => index);
    revealStatus.textContent = '已重新洗牌。';
    preparePack();
  } else if (stage.dataset.view === 'card') {
    preparePack();
  } else {
    openPack();
  }
});
