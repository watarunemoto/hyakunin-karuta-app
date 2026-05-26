// ===== 状態管理 =====
const state = {
  levels: {},        // poemId -> 0〜4
  filter: 'all',     // 'all' | '1' | '2' | '3' | '4'
  streak: 0,
  currentPoem: null,
  currentChoices: [],
  startTime: null,
  answered: false,
  detailBackScreen: 'screen-list',
};

// 初期化
function init() {
  POEMS.forEach(p => { state.levels[p.id] = 0; });
  renderHome();
  renderPoemGrid();
  playJokaAnimation();
  startJokaInterval();
}

// ===== 序歌 =====
function toggleJokaDetail() {
  document.getElementById('joka-section').classList.toggle('expanded');
}

let jokaShimoFlip = Math.random() < 0.5;
let jokaInterval = null;

function updateJokaShimo() {
  const el = document.getElementById('joka-shimo');
  el.style.transition = 'opacity 0.5s ease';
  el.style.opacity = '0';
  setTimeout(() => {
    const ha = jokaShimoFlip ? 'を' : 'は';
    el.textContent = `今${ha}春べと　さくやこの花`;
    jokaShimoFlip = !jokaShimoFlip;
    el.style.opacity = '1';
  }, 500);
}

function startJokaInterval() {
  if (jokaInterval) clearInterval(jokaInterval);
  jokaInterval = setInterval(updateJokaShimo, 10000);
}

function stopJokaInterval() {
  if (jokaInterval) { clearInterval(jokaInterval); jokaInterval = null; }
}

function playJokaAnimation() {
  const shimo = document.getElementById('joka-shimo');
  shimo.style.transition = '';
  shimo.style.opacity = '';
  const ha = jokaShimoFlip ? 'を' : 'は';
  shimo.textContent = `今${ha}春べと　さくやこの花`;
  jokaShimoFlip = !jokaShimoFlip;
  const el = document.getElementById('joka-section');
  el.classList.remove('playing');
  void el.offsetWidth;
  el.classList.add('playing');
}

// ===== 画面遷移 =====
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (id === 'screen-list') {
    document.getElementById('list-filter-select').value = state.filter;
    renderPoemGrid(state.filter);
  }
  if (id === 'screen-home') { playJokaAnimation(); startJokaInterval(); }
  else stopJokaInterval();
  window.scrollTo(0, 0);
}

// ===== ホーム =====
function renderHome() {
  const vals = Object.values(state.levels);
  const mastered  = vals.filter(v => v >= 4).length;
  const learning  = vals.filter(v => v > 0 && v < 4).length;
  const untouched = vals.filter(v => v === 0).length;
  document.getElementById('stat-mastered').textContent  = mastered;
  document.getElementById('stat-learning').textContent  = learning;
  document.getElementById('stat-untouched').textContent = untouched;
}

function setFilter(f) {
  state.filter = f;
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.filter === f);
  });
}

// ===== フィルタ対象の歌を返す =====
function getFilteredPoems() {
  return POEMS.filter(p => {
    if (state.filter === 'all') return true;
    if (state.filter === 'similar') return p.similar_kimari_ji && p.similar_kimari_ji.length > 0;
    const n = parseInt(state.filter);
    if (n === 4) return p.kimari_ji_length >= 4;
    return p.kimari_ji_length === n;
  });
}

// ===== トレーニング =====
function startTraining() {
  showScreen('screen-training');
  document.getElementById('question-area').classList.remove('hidden');
  document.getElementById('result-area').classList.add('hidden');
  state.streak = 0;
  updateStreak();
  nextQuestion();
}

// SRS: 重み付き選択
function pickNextPoem(pool) {
  const weights = pool.map(p => {
    const lv = state.levels[p.id];
    // lv0:8, lv1:4, lv2:2, lv3:1, lv4:0.5
    return [8, 4, 2, 1, 0.5][lv] ?? 0.5;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function nextQuestion() {
  const pool = getFilteredPoems();
  if (pool.length === 0) { alert('対象の歌がありません'); return; }

  state.answered = false;
  document.getElementById('question-area').classList.remove('hidden');
  document.getElementById('result-area').classList.add('hidden');

  const poem = pickNextPoem(pool);
  state.currentPoem = poem;

  // 決まり字を強調した上の句を表示
  const highlighted = poem.kamino_ku.replace(
    poem.kimari_ji,
    `<span class="kimari">${poem.kimari_ji}</span>`
  );
  document.getElementById('question-poem').innerHTML = highlighted;
  document.getElementById('question-kana').textContent = poem.kamino_ku_kana;

  // 選択肢生成
  const choices = buildChoices(poem, pool);
  state.currentChoices = choices;
  renderChoices(choices);

  // タイマー開始
  state.startTime = Date.now();
  startTimerBar();
  updateProgress(pool);
}

function buildChoices(correct, pool) {
  const allPoems = POEMS;
  let distractors = [];

  // 1. 決まり字が類似した歌を優先
  if (correct.similar_kimari_ji && correct.similar_kimari_ji.length > 0) {
    const similar = correct.similar_kimari_ji
      .map(id => allPoems.find(p => p.id === id))
      .filter(Boolean);
    distractors.push(...similar);
  }

  // 2. 同じ決まり字長の歌で補充
  if (distractors.length < 3) {
    const sameLen = allPoems.filter(p =>
      p.id !== correct.id &&
      p.kimari_ji_length === correct.kimari_ji_length &&
      !distractors.some(d => d.id === p.id)
    );
    shuffle(sameLen);
    distractors.push(...sameLen.slice(0, 3 - distractors.length));
  }

  // 3. それでも足りなければランダム補充
  if (distractors.length < 3) {
    const others = allPoems.filter(p =>
      p.id !== correct.id && !distractors.some(d => d.id === p.id)
    );
    shuffle(others);
    distractors.push(...others.slice(0, 3 - distractors.length));
  }

  const choices = [correct, ...distractors.slice(0, 3)];
  shuffle(choices);
  return choices;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function renderChoices(choices) {
  const grid = document.getElementById('choices-grid');
  grid.innerHTML = '';
  choices.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = p.shimono_ku;
    btn.onclick = () => answer(p.id);
    grid.appendChild(btn);
  });
}

// タイマーバー
let timerInterval = null;
function startTimerBar() {
  clearInterval(timerInterval);
  const bar = document.getElementById('timer-bar');
  bar.style.width = '100%';
  bar.style.transition = 'none';
  requestAnimationFrame(() => {
    bar.style.transition = 'width 0.1s linear';
  });
  // 視覚的なカウントダウン（15秒）
  const duration = 15000;
  const start = Date.now();
  timerInterval = setInterval(() => {
    const elapsed = Date.now() - start;
    const ratio = Math.max(0, 1 - elapsed / duration);
    bar.style.width = (ratio * 100) + '%';
    // 残り少なくなったら色を変える
    if (ratio < 0.3) bar.style.background = 'var(--vermilion)';
    else bar.style.background = 'linear-gradient(90deg, var(--gold), var(--vermilion))';
  }, 100);
}

function stopTimerBar() {
  clearInterval(timerInterval);
}

// 回答処理
function answer(selectedId) {
  if (state.answered) return;
  state.answered = true;
  stopTimerBar();

  const elapsed = (Date.now() - state.startTime) / 1000;
  const correct = state.currentPoem;
  const isCorrect = selectedId === correct.id;

  // ボタンに正解・不正解を反映
  const btns = document.querySelectorAll('.choice-btn');
  btns.forEach(btn => {
    btn.disabled = true;
    const poem = state.currentChoices.find(p => p.shimono_ku === btn.textContent);
    if (poem && poem.id === correct.id) btn.classList.add('correct');
    else if (poem && poem.id === selectedId && !isCorrect) btn.classList.add('wrong');
  });

  // レベル更新
  if (isCorrect) {
    state.levels[correct.id] = Math.min(4, (state.levels[correct.id] || 0) + 1);
    state.streak++;
  } else {
    state.levels[correct.id] = Math.max(0, (state.levels[correct.id] || 0) - 1);
    state.streak = 0;
  }
  updateStreak();
  renderHome();

  // 少し待ってから結果表示
  setTimeout(() => showResult(isCorrect, elapsed, correct), 600);
}

function showResult(isCorrect, elapsed, poem) {
  document.getElementById('question-area').classList.add('hidden');
  document.getElementById('result-area').classList.remove('hidden');

  // バッジ
  const badge = document.getElementById('result-badge');
  badge.textContent = isCorrect ? '✅' : '❌';

  // 速度ランク
  const speedEl = document.getElementById('result-speed');
  if (isCorrect) {
    if (elapsed <= 1.0) speedEl.textContent = '★★★ 競技レベル！ (' + elapsed.toFixed(1) + '秒)';
    else if (elapsed <= 3.0) speedEl.textContent = '★★☆ なかなか速い！ (' + elapsed.toFixed(1) + '秒)';
    else speedEl.textContent = '★☆☆ もう少し速く！ (' + elapsed.toFixed(1) + '秒)';
  } else {
    speedEl.textContent = '正解は下の句をよく確認しよう (' + elapsed.toFixed(1) + '秒)';
    speedEl.style.color = 'var(--vermilion)';
  }

  // 全歌表示（決まり字強調）
  const kamiHigh = poem.kamino_ku.replace(
    poem.kimari_ji,
    `<span class="kimari">${poem.kimari_ji}</span>`
  );
  document.getElementById('result-kamino').innerHTML = kamiHigh;
  document.getElementById('result-shimono').textContent = poem.shimono_ku;
  document.getElementById('result-author').textContent = '作者：' + poem.author;
  document.getElementById('result-translation').textContent = poem.modern_translation;
  document.getElementById('result-background').textContent = poem.background;

  // 歌カードリンク
  const linkBtn = document.getElementById('btn-card-link');
  linkBtn.onclick = () => {
    state.detailBackScreen = 'screen-training';
    showDetail(poem.id);
  };
}

function updateStreak() {
  document.getElementById('streak-badge').textContent = '🔥 ' + state.streak;
}

function updateProgress(pool) {
  const mastered = pool.filter(p => state.levels[p.id] >= 4).length;
  const pct = pool.length > 0 ? (mastered / pool.length * 100) : 0;
  document.getElementById('progress-bar').style.width = pct + '%';
  document.getElementById('progress-text').textContent = mastered + ' / ' + pool.length;
}

// ===== 歌カード一覧 =====
function renderPoemGrid(filter = 'all') {
  const grid = document.getElementById('poem-grid');
  grid.innerHTML = '';
  const poems = filter === 'all' ? POEMS : POEMS.filter(p => {
    if (filter === 'similar') return p.similar_kimari_ji && p.similar_kimari_ji.length > 0;
    const n = parseInt(filter);
    if (n === 4) return p.kimari_ji_length >= 4;
    return p.kimari_ji_length === n;
  });

  poems.forEach(p => {
    const lv = state.levels[p.id] || 0;
    const card = document.createElement('div');
    card.className = 'poem-card';
    card.innerHTML = `
      <div class="level-badge level-${lv}">${lv}</div>
      <div class="poem-card-num">第${p.id}番</div>
      <div class="poem-card-kimari">決まり字：${p.kimari_ji}（${p.kimari_ji_length}字）</div>
      <div class="poem-card-poem">${p.kamino_ku}<br>${p.shimono_ku}</div>
      <div class="poem-card-author">${p.author}</div>
    `;
    card.onclick = () => {
      state.detailBackScreen = 'screen-list';
      showDetail(p.id);
    };
    grid.appendChild(card);
  });
}

function filterList() {
  const val = document.getElementById('list-filter-select').value;
  renderPoemGrid(val);
}

// ===== 歌カード詳細 =====
function showDetail(poemId) {
  const poem = POEMS.find(p => p.id === poemId);
  if (!poem) return;

  // ヘッダー
  document.getElementById('detail-num').textContent = `第${poem.id}番`;

  // 歌カード
  const kamiHigh = poem.kamino_ku.replace(
    poem.kimari_ji,
    `<span class="kimari">${poem.kimari_ji}</span>`
  );
  document.getElementById('detail-kamino').innerHTML = kamiHigh;
  document.getElementById('detail-kamino-kana').textContent = poem.kamino_ku_kana;
  document.getElementById('detail-shimono').textContent = poem.shimono_ku;
  document.getElementById('detail-shimono-kana').textContent = poem.shimono_ku_kana;
  document.getElementById('detail-kimari-badge').textContent =
    `決まり字：${poem.kimari_ji}（${poem.kimari_ji_length}字決まり）`;

  // 作者
  const author = AUTHORS.find(a => a.author_id === poem.author_id);

  // 時代バッジ
  if (author) {
    document.getElementById('detail-era-badge').textContent =
      `${author.era}　${author.era_year}`;
  } else {
    document.getElementById('detail-era-badge').textContent = '';
  }

  document.getElementById('detail-author-name').textContent = poem.author;
  document.getElementById('detail-author-profile').textContent = author ? author.profile : '';

  // 同時代の関係
  const relationsEl = document.getElementById('detail-relations');
  if (author && author.relations) {
    relationsEl.textContent = author.relations;
    relationsEl.classList.remove('hidden');
  } else {
    relationsEl.classList.add('hidden');
  }

  // 同じ作者の他の歌
  const otherPoems = author ? author.poems.filter(id => id !== poem.id) : [];
  const otherEl = document.getElementById('detail-author-other');
  if (otherPoems.length > 0) {
    otherEl.innerHTML = '<div style="font-size:0.75rem;color:var(--mist);margin-bottom:0.4rem">同じ作者の歌：</div>' +
      otherPoems.map(id => {
        const op = POEMS.find(p => p.id === id);
        return op ? `<span class="other-poem-link" onclick="showDetail(${id})">第${id}番</span>` : '';
      }).join('');
  } else {
    otherEl.innerHTML = '';
  }

  // 地名情報
  const locs = (typeof POEM_LOCATIONS !== 'undefined') ? (POEM_LOCATIONS[poem.id] || []) : [];
  const locCard = document.getElementById('detail-locations-card');
  const locList = document.getElementById('detail-locations-list');
  if (locs.length > 0) {
    locCard.classList.remove('hidden');
    locList.innerHTML = locs.map(loc => `
      <div class="location-item">
        <div class="location-name">📍 ${loc.name}</div>
        <div class="location-modern">${loc.modern}</div>
        <div class="location-desc">${loc.desc}</div>
        <a class="location-wiki" href="${loc.wiki}" target="_blank" rel="noopener">
          Wikipedia で詳しく見る →
        </a>
      </div>
    `).join('');
  } else {
    locCard.classList.add('hidden');
  }

  // 語呂合わせ
  const gd = GOROHAWASE[poem.id];
  if (gd) {
    const shimoYomi = poem.shimono_ku_kana.split(' ')[0];
    const makeGoro = (kimariPart, shimoPart) =>
      `<span class="goro-kimari">${kimariPart}</span>` +
      `<span class="goro-sep">｜</span>` +
      `${shimoPart}`;
    document.getElementById('goro-yomi').innerHTML  = makeGoro(poem.kimari_ji, shimoYomi);
    document.getElementById('goro-kanji').innerHTML = makeGoro(gd.kami, gd.shimo);
    document.getElementById('goro-sosaku').textContent = gd.sosaku;
    document.getElementById('detail-gorohawase-card').classList.remove('hidden');
  } else {
    document.getElementById('detail-gorohawase-card').classList.add('hidden');
  }

  // 解説
  document.getElementById('detail-translation').textContent = poem.modern_translation;
  document.getElementById('detail-background').textContent = poem.background;

  // 習熟度
  const lv = state.levels[poem.id] || 0;
  const levelEl = document.getElementById('detail-level-display');
  const desc = ['未学習', '学習開始', '覚えてきた', 'かなり定着', '習得済み'][lv];
  levelEl.innerHTML = [0,1,2,3,4].map(i =>
    `<div class="level-dot ${i < lv ? 'filled' : ''}">${i < lv ? '★' : '☆'}</div>`
  ).join('') + `<span class="level-desc">${desc}</span>`;

  // 戻るボタン
  document.getElementById('detail-back-btn').onclick = () =>
    showScreen(state.detailBackScreen);

  showScreen('screen-detail');
}

// ===== 起動 =====
init();
