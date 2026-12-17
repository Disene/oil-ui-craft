(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const plants = [['laurel','月桂'], ['pine','松枝'], ['ginkgo','银杏'], ['violet','紫罗兰'], ['fern','蕨叶'], ['camellia','山茶']];
  const board = $('board'), outcome = $('outcome');
  const matched = new Set();
  const revealMs = 950;
  let deck = [5,0,2,1,2,4,3,1,0,4,3,5], flips = [], moves = 0, limit = 18;
  let state = 'ready', timer = 0, due = 0, remaining = revealMs, cursor = 0;

  function build() {
    const fragment = document.createDocumentFragment();
    deck.forEach((value, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile';
      b.dataset.index = i;
      b.dataset.pair = value;
      const [id, name] = plants[value];
      b.innerHTML = `<span class="print" aria-hidden="true">
        <span class="back"><svg viewBox="0 0 100 100"><use href="#reverse"/></svg></span>
        <span class="front"><svg viewBox="0 0 100 100"><use href="#${id}"/></svg><small>${name}</small></span>
      </span>`;
      b.addEventListener('click', () => flip(i));
      fragment.append(b);
    });
    board.replaceChildren(fragment);
  }

  function render() {
    const ready = state === 'ready', playing = state === 'playing', paused = state === 'paused';
    document.body.dataset.state = state;
    $('moves').textContent = moves + ' / ' + limit;
    $('pairs').textContent = matched.size / 2 + ' / 6';
    $('cover').hidden = !paused;
    board.inert = ready || paused;
    $('pause').disabled = !playing && !paused;
    $('pause').textContent = paused ? '继续' : '暂停';
    $('difficulty').disabled = playing || paused;
    $('start').hidden = !ready;
    $('restart').hidden = ready;
    $('restart').textContent = playing || paused ? '重新开始' : '再来一局';
    $('restart').classList.toggle('primary', !playing && !paused);
    const tiles = [...board.children];
    const current = tiles.indexOf(document.activeElement);
    tiles.forEach((b, i) => {
      const flipped = flips.includes(i);
      const face = ready ? [0,2,5,7,8,10].includes(i) : matched.has(i) || flipped;
      b.dataset.matched = String(matched.has(i));
      b.setAttribute('aria-pressed', String(face));
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 张，' +
        (face ? plants[deck[i]][1] : '未翻开') + (matched.has(i) ? '，已配对' : ''));
      // Preserve keyboard focus on the last face until a mismatch turns back over.
      b.disabled = !playing || matched.has(i) || (flips.length === 2 && !flipped);
      if (flipped && !b.disabled) b.setAttribute('aria-disabled', 'true');
      else b.removeAttribute('aria-disabled');
    });
    if (playing && matched.has(current)) {
      const next = tiles.find((tile, i) => i > current && !tile.disabled) || tiles.find(tile => !tile.disabled);
      next?.focus();
    }
    if (state === 'won' || state === 'lost') outcome.focus();
  }

  function start() {
    clearTimeout(timer);
    timer = 0;
    deck = plants.flatMap((_, i) => [i, i]);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    matched.clear();
    flips = [];
    cursor = moves = 0;
    limit = Number($('difficulty').value);
    state = 'playing';
    build();
    outcome.textContent = '已洗牌，请翻开第一张。';
    render();
    board.firstElementChild.focus();
  }

  function finishOrContinue(message) {
    if (matched.size === deck.length) {
      state = 'won';
      outcome.textContent = '六对植物已集齐！共用了 ' + moves + ' 步。';
    } else if (moves >= limit) {
      state = 'lost';
      outcome.textContent = '步数已用完。本局找到 ' + matched.size / 2 + ' 对植物。';
    } else outcome.textContent = message;
    render();
  }

  function schedule(ms) {
    due = performance.now() + ms;
    timer = setTimeout(() => {
      timer = 0;
      flips = [];
      finishOrContinue('再试一次，还剩 ' + (limit - moves) + ' 步。');
    }, ms);
  }

  function flip(i) {
    if (state !== 'playing' || matched.has(i) || flips.includes(i) || flips.length >= 2) return;
    flips.push(i);
    const name = plants[deck[i]][1];
    if (flips.length === 1) {
      outcome.textContent = '翻到了' + name + '，另一张在哪里？';
    } else {
      moves++;
      if (deck[flips[0]] === deck[i]) {
        flips.forEach(index => matched.add(index));
        flips = [];
        finishOrContinue(name + '配对成功！还差 ' + (6 - matched.size / 2) + ' 对。');
        return;
      }
      outcome.textContent = plants[deck[flips[0]]][1] + '和' + name + '不同，记住它们的位置。';
      schedule(revealMs);
    }
    render();
  }

  function pause() {
    if (state !== 'playing') return;
    if (timer) {
      remaining = Math.max(0, due - performance.now());
      clearTimeout(timer);
      timer = 0;
    }
    state = 'paused';
    outcome.textContent = '';
    render();
    $('pause').focus();
  }

  function togglePause() {
    if (state === 'playing') return pause();
    if (state !== 'paused') return;
    state = 'playing';
    outcome.textContent = flips.length === 1 ? '请翻开第二张。' : '已继续当前一局。';
    render();
    if (flips.length === 2) schedule(remaining);
    (board.children[cursor].disabled ? board.querySelector(':enabled') : board.children[cursor])?.focus();
  }

  $('start').addEventListener('click', start);
  $('restart').addEventListener('click', start);
  $('pause').addEventListener('click', togglePause);
  $('difficulty').addEventListener('change', () => {
    if (state !== 'ready') return;
    limit = Number($('difficulty').value);
    render();
  });
  board.addEventListener('focusin', e => { cursor = Number(e.target.dataset.index); });
  board.addEventListener('keydown', e => {
    const columns = getComputedStyle(board).gridTemplateColumns.split(' ').length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[e.key];
    if (!step || state !== 'playing') return;
    e.preventDefault();
    const buttons = board.children;
    let i = cursor;
    for (let n = 0; n < buttons.length; n++) {
      i = (i + step + buttons.length) % buttons.length;
      if (!buttons[i].disabled) { buttons[i].focus(); break; }
    }
  });
  document.addEventListener('keydown', e => {
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !$('rules').open && e.code === 'KeyP') togglePause();
  });
  $('help').addEventListener('click', () => {
    pause();
    $('rules').showModal();
    $('closeRules').focus();
  });
  $('closeRules').addEventListener('click', () => $('rules').close());
  $('rules').addEventListener('close', () => $('help').focus());
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  outcome.textContent = '牌面预览，开始后会重新洗牌。';
  build();
  render();
})();
