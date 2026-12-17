// Each study is independent. Keep the matching block and its local HTML when adapting a pattern.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];

  // 07. Derive both SVG paths and the summary from the same observations.
  if ($('trendValue')) {
    const periods = {
      week: {
        values: [135, 167, 154, 240, 192, 253, 291],
        ticks: ['周一', '周四', '周日'], delta: '比上周 +12.4%', peak: '周日'
      },
      month: {
        values: [529, 680, 847, 738, 937, 785, 853, 911],
        ticks: ['1–4 日', '13–16 日', '29–30 日'], delta: '比上月 +8.1%', peak: '17–20 日'
      }
    };
    function draw(button) {
      const {values, ticks, delta, peak} = periods[button.dataset.period];
      const total = values.reduce((sum, n) => sum + n, 0).toLocaleString('en-US');
      all('[data-period]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      $('trendValue').textContent = total;
      $('trendDelta').textContent = delta;
      const max = Math.max(...values);
      $('trendCaption').textContent = peak + '阅读最多，共 ' + max + ' 次。';
      const points = values.map((n, i) => (300 * i / (values.length - 1)) + ' ' + (100 - n / max * 90));
      const line = 'M' + points.join(' L');
      $('trendLine').setAttribute('d', line);
      $('trendArea').setAttribute('d', line + ' V100 H0Z');
      $('trendAxis').replaceChildren(...ticks.map(label => {
        const span = document.createElement('span');
        span.textContent = label;
        return span;
      }));
    }
    all('[data-period]').forEach(b => b.addEventListener('click', () => draw(b)));
    draw(document.querySelector('[data-period][aria-pressed="true"]'));
  }

  // 08. The range and hint announce the limit even if the graphic is hidden.
  $('quotaRange')?.addEventListener('input', e => {
    const v = Number(e.target.value);
    e.target.setAttribute('aria-valuetext', v + ' GB');
    e.target.closest('.quota').toggleAttribute('data-limit', v >= 90);
    $('quotaRing').style.setProperty('--amount', v + '%');
    $('quotaCenter').textContent = v + '%';
    $('quotaText').textContent = v + ' / 100 GB';
    $('remaining').textContent = '剩余 ' + (100 - v) + ' GB';
    $('quotaHint').textContent = v === 100 ? '容量已满' : v >= 90 ? '即将达到容量上限' : '';
  });

  // 09. A tentative change does not silently replace the previously confirmed time.
  if ($('book')) {
    const slots = all('[data-slot]');
    let confirmed = null;
    let slot = null;
    function update() {
      slots.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.slot === slot)));
      $('book').disabled = slot === confirmed;
      $('book').textContent = slot === confirmed ? '已确认' : confirmed ? '确认改期' : '确认时段';
      $('bookingStatus').textContent = slot === confirmed
        ? '已确认演示时段 ' + slot + '，未创建真实预约。'
        : confirmed ? '原时段 ' + confirmed + '，拟改为 ' + slot + '。' : '仅演示，不会创建真实预约。';
    }
    slots.forEach(b => b.addEventListener('click', () => { slot = b.dataset.slot; update(); }));
    $('book').addEventListener('click', () => {
      confirmed = slot;
      update();
      slots.find(b => b.dataset.slot === slot).focus();
    });
  }

  // 10. Calculate in cents to keep both price readouts consistent.
  if ($('seats')) {
    function price() {
      const n = Number($('seats').value);
      const annual = $('annual').checked;
      const cents = n * (annual ? 1920 : 2400);
      $('seatCount').value = String(n);
      $('price').textContent = '¥' + (cents / 100).toFixed(annual ? 2 : 0);
      $('priceDescription').textContent = annual
        ? n + ' 席 · 年度合计 ¥' + (cents * 12 / 100).toFixed(2)
        : n + ' 席 × ¥24 / 月';
    }
    $('seats').addEventListener('input', price);
    $('annual').addEventListener('change', price);
  }

  // 11. Keep keyboard focus on an available action at each end of the sequence.
  if ($('advance')) {
    let stage = 0;
    const descriptions = ['准备 · 选一张封面照片', '制作 · 排好标题和署名', '核对 · 检查出血与裁切位置'];
    function task(next) {
      stage = next;
      all('[data-stage]').forEach((el, i) => {
        if (i === stage) el.setAttribute('aria-current', 'step');
        else el.removeAttribute('aria-current');
      });
      $('taskState').textContent = descriptions[stage];
      $('advance').textContent = ['进入制作', '进入核对', '已到核对阶段'][stage];
      $('advance').disabled = stage === 2;
      $('undo').disabled = stage === 0;
      if (stage === 2) $('undo').focus();
      if (stage === 0) $('advance').focus();
    }
    $('advance').addEventListener('click', () => task(stage + 1));
    $('undo').addEventListener('click', () => task(stage - 1));
  }

  // 12. Ordinary disclosure with local Escape. Do not trap Tab.
  if ($('drawerToggle')) {
    const toggle = $('drawerToggle');
    const panel = $('inlineDrawer');
    function drawer(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '收起使用条件' : '展开使用条件';
      if (!open) toggle.focus();
    }
    toggle.addEventListener('click', () => drawer(panel.hidden));
    $('drawerClose').addEventListener('click', () => drawer(false));
    toggle.closest('article').addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) drawer(false);
    });
  }

  // 13. Use one split value for the image mask, divider and percentage.
  $('compareRange')?.addEventListener('input', e => {
    const split = e.target.value + '%';
    $('compareFront').parentElement.style.setProperty('--split', split);
    $('compareValue').value = split;
    e.target.setAttribute('aria-valuetext', '新版 ' + split);
  });

  // 14. Manual carousel, no auto-advance.
  if ($('artwork')) {
    let art = 0;
    const titles = ['山与圆', '窗边的光', '不对称的静物'];
    function showArt(delta) {
      art = (art + delta + titles.length) % titles.length;
      $('artwork').dataset.art = String(art);
      $('artwork').setAttribute('aria-label', '几何作品，' + titles[art]);
      $('artTitle').textContent = titles[art];
      $('artIndex').textContent = '0' + (art + 1) + ' / 03';
    }
    $('artPrev').addEventListener('click', () => showArt(-1));
    $('artNext').addEventListener('click', () => showArt(1));
  }

  // 15. Metadata only. Never send the file or read its contents.
  if ($('csvFile')) {
    const file = $('csvFile');
    file.addEventListener('change', () => {
      const f = file.files[0];
      const invalid = !!f && (!/\.csv$/i.test(f.name) || f.size > 1024 * 1024);
      $('clearFile').disabled = !f;
      file.setAttribute('aria-invalid', String(invalid));
      $('fileStatus').classList.toggle('error', invalid);
      $('fileStatus').textContent = !f ? ''
        : invalid ? f.name + ' 不符合要求，请改选不超过 1 MB 的 CSV 文件。'
        : '已选择 ' + f.name + ' · ' + f.size + ' 字节，未上传。';
    });
    $('clearFile').addEventListener('click', () => {
      file.value = '';
      file.removeAttribute('aria-invalid');
      $('clearFile').disabled = true;
      $('fileStatus').classList.remove('error');
      $('fileStatus').textContent = '选择已清除，未上传任何文件。';
      file.focus();
    });
  }

  // 16. Native details/summary requires no scripting.

  // 17. Any edit after confirmation returns to review.
  if ($('confirmReady')) {
    const checks = all('[data-ready]');
    checks.forEach(c => c.addEventListener('change', () => {
      const n = checks.filter(x => x.checked).length;
      $('readiness').value = n;
      $('checkProgress').textContent = n + ' / 3';
      $('confirmReady').disabled = n !== 3;
      $('readyStatus').textContent = '';
    }));
    $('confirmReady').addEventListener('click', () => {
      $('readyStatus').textContent = '演示核对已完成，没有发布内容。';
      $('confirmReady').disabled = true;
      checks.at(-1).focus();
    });
  }

  // 18. Keep the input focused while traversing suggestions, including during IME input.
  if ($('place')) {
    const places = ['阅读空间', '制作工坊', '展示长廊'];
    const field = $('place');
    const list = $('placeList');
    const help = $('placeHelp');
    const status = $('placeStatus');
    let matches = [];
    let active = -1;
    let composing = false;
    function closeList() {
      list.hidden = true;
      help.hidden = true;
      field.removeAttribute('aria-describedby');
      if (matches.length) status.textContent = '';
      field.setAttribute('aria-expanded', 'false');
      field.removeAttribute('aria-activedescendant');
      active = -1;
    }
    function setActive(i) {
      active = i;
      [...list.children].forEach((el, n) => el.setAttribute('aria-selected', String(n === i)));
      field.setAttribute('aria-activedescendant', list.children[i].id);
      list.children[i].scrollIntoView({block: 'nearest'});
    }
    function choose(i) {
      field.value = matches[i];
      closeList();
      status.textContent = '已选择：' + matches[i];
    }
    function findPlaces() {
      const query = field.value.trim();
      matches = places.filter(x => x.includes(query));
      closeList();
      list.replaceChildren();
      matches.forEach((name, i) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.id = 'place-option-' + i;
        li.textContent = name;
        li.setAttribute('aria-selected', 'false');
        li.addEventListener('pointerdown', e => e.preventDefault());
        li.addEventListener('click', () => choose(i));
        list.append(li);
      });
      list.hidden = matches.length === 0;
      field.setAttribute('aria-expanded', String(matches.length > 0));
      help.hidden = list.hidden;
      if (!list.hidden) field.setAttribute('aria-describedby', 'placeHelp');
      // Announce counts and confirmed values without repeating the visible list or field.
      status.classList.toggle('announce-only', !list.hidden);
      status.textContent = matches.length ? '找到 ' + matches.length + ' 个候选。' : '没有匹配空间。清空输入可查看全部。';
    }
    field.addEventListener('input', () => { if (!composing) findPlaces(); });
    field.addEventListener('focus', findPlaces);
    field.addEventListener('click', () => { if (list.hidden && !composing) findPlaces(); });
    field.addEventListener('blur', closeList);
    field.addEventListener('compositionstart', () => { composing = true; });
    field.addEventListener('compositionend', () => {
      composing = false;
      if (document.activeElement === field) findPlaces();
    });
    field.addEventListener('keydown', e => {
      if (composing || e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); closeList(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) findPlaces();
        if (!matches.length) return;
        const down = e.key === 'ArrowDown';
        if (active < 0) setActive(down ? 0 : matches.length - 1);
        else setActive((active + (down ? 1 : -1) + matches.length) % matches.length);
      }
      if (e.key === 'Enter' && !list.hidden && active >= 0) { e.preventDefault(); choose(active); }
    });
  }

  // 19. The delay models a pending request. Only a successful local result updates saved values.
  if ($('savePreferences')) {
    const inputs = [$('digest'), $('notification')];
    const fail = $('failSave');
    const save = $('savePreferences');
    const reset = $('resetPreferences');
    const status = $('preferenceStatus');
    let saved = inputs.map(input => input.checked);
    function preferences() {
      const dirty = inputs.some((input, i) => input.checked !== saved[i]);
      save.disabled = reset.disabled = !dirty;
      save.textContent = '保存更改';
      status.classList.remove('error');
      status.textContent = dirty ? '有未保存的更改' : '';
    }
    inputs.forEach(input => input.addEventListener('change', preferences));
    save.addEventListener('click', () => {
      if (save.getAttribute('aria-disabled') === 'true') return;
      const shouldFail = fail.checked;
      save.setAttribute('aria-disabled', 'true');
      save.setAttribute('aria-busy', 'true');
      save.textContent = '保存中…';
      status.textContent = '正在保存到当前页面…';
      status.classList.add('announce-only');
      status.classList.remove('error');
      [...inputs, fail, reset].forEach(input => input.disabled = true);
      setTimeout(() => {
        [...inputs, fail, reset].forEach(input => input.disabled = false);
        save.removeAttribute('aria-disabled');
        save.removeAttribute('aria-busy');
        status.classList.remove('announce-only');
        if (shouldFail) {
          fail.checked = false;
          status.classList.add('error');
          status.textContent = '模拟保存失败。你的更改已保留，可以重试或还原。';
          save.textContent = '重试保存';
          return;
        }
        saved = inputs.map(input => input.checked);
        if (document.activeElement === save) inputs[0].focus();
        preferences();
        status.textContent = '已保存在此演示会话，刷新后重置。';
      }, 450);
    });
    reset.addEventListener('click', () => {
      inputs.forEach((input, i) => input.checked = saved[i]);
      fail.checked = false;
      inputs[0].focus();
      preferences();
      status.textContent = '已还原至上次保存的设置。';
    });
  }
})();
