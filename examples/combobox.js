// Progressive enhancement for static, single-choice selects. The native control
// keeps its original ID, name, value and change events. Only labels move.
(() => {
  'use strict';

  function uniqueId(base) {
    let id = base;
    for (let n = 2; document.getElementById(id); n++) id = base + '-' + n;
    return id;
  }

  function enhance(source) {
    const placeholder = source.options[0];
    if (!source.id || source.hidden || source.multiple || source.size > 1 || placeholder?.value !== '') return;
    const id = source.id;
    const zh = /^zh(?:-|$)/i.test(source.closest('[lang]')?.lang || '');
    const text = zh ? {
      list: '候选', empty: '没有匹配项，清空后重试。', required: '请选择一项。',
      help: '方向键浏览，回车选定，Esc 收起', selected: '已选择：', found: n => '找到 ' + n + ' 个候选。'
    } : {
      list: ' options', empty: 'No matches. Clear the search to try again.', required: 'Choose an option.',
      help: 'Arrow keys to browse, Enter to select, Esc to close.', selected: 'Selected: ',
      found: n => n + (n === 1 ? ' option.' : ' options.')
    };
    const label = source.getAttribute('aria-label') || source.labels[0]?.textContent.trim() || placeholder.label;
    // Use a short explicit field name only. A wrapping label may contain every option.
    const directLabel = source.labels[0];
    const title = source.getAttribute('aria-label') ||
      (directLabel && !directLabel.contains(source) && directLabel.textContent.trim());
    const fieldName = title && title.replace(/[：:*\s]+$/u, '');
    if (source.dataset.requiredMessage?.trim()) text.required = source.dataset.requiredMessage.trim();
    else if (zh && fieldName && /^[\p{L}\p{N} ]{1,16}$/u.test(fieldName)) text.required = '请从列表选择' + fieldName + '。';
    const root = document.createElement('div');
    root.className = 'craft-combo';
    root.innerHTML = `
      <input role="combobox" aria-expanded="false" aria-autocomplete="list" autocomplete="off">
      <span class="combo-value" aria-hidden="true"></span>
      <button type="button" tabindex="-1" aria-expanded="false" aria-haspopup="listbox">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
      </button>
      <div class="suggestions" hidden>
        <ul role="listbox"></ul>
        <p class="combo-empty" hidden></p>
        <p class="combo-help" hidden></p>
      </div>
      <p role="status"></p>`;
    const field = root.querySelector('input');
    const toggle = root.querySelector('button');
    const list = root.querySelector('ul');
    const popup = list.parentElement;
    const status = root.querySelector('[role="status"]');
    const empty = root.querySelector('.combo-empty');
    const help = root.querySelector('.combo-help');
    const display = root.querySelector('.combo-value');
    const error = document.createElement('span');
    error.className = 'craft-combo-error';
    error.hidden = true;
    error.id = uniqueId(id + 'Error');
    error.setAttribute('role', 'alert');
    empty.textContent = text.empty;
    help.textContent = text.help;
    field.id = uniqueId(id + 'Input');
    const labels = [...source.labels];
    // A second control with id=source.name breaks form.elements.namedItem().
    for (const label of labels) label.htmlFor = field.id;
    if (source.hasAttribute('form')) field.setAttribute('form', source.getAttribute('form'));
    field.placeholder = placeholder.label;
    if (source.hasAttribute('aria-label')) field.setAttribute('aria-label', label);
    for (const attr of ['aria-labelledby', 'aria-describedby']) {
      if (source.hasAttribute(attr)) field.setAttribute(attr, source.getAttribute(attr));
    }
    toggle.id = uniqueId(id + 'Toggle');
    list.id = uniqueId(id + 'List');
    help.id = uniqueId(id + 'Help');
    empty.id = uniqueId(id + 'Empty');
    status.id = uniqueId(id + 'Status');
    list.setAttribute('aria-label', label + text.list);
    toggle.setAttribute('aria-label', label + text.list);
    toggle.setAttribute('aria-controls', list.id);
    field.setAttribute('aria-controls', list.id);
    const options = [...source.options].slice(1).map((item, index) => {
      const option = document.createElement('li');
      option.id = uniqueId(id + '-option-' + index);
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.dataset.value = item.value;
      if (item.matches(':disabled')) option.setAttribute('aria-disabled', 'true');
      option.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg>';
      option.prepend(item.label);
      list.append(option);
      return option;
    });
    source.hidden = true;
    source.before(root);
    root.append(source);
    root.after(error);
    let selected = null;
    let active = null;
    let composing = false;
    let pointerOpening = false;

    function describe(withHelp) {
      const ids = [source.getAttribute('aria-describedby'), withHelp && help.id, !error.hidden && error.id].filter(Boolean);
      if (ids.length) field.setAttribute('aria-describedby', ids.join(' '));
      else field.removeAttribute('aria-describedby');
    }
    function positionList() {
      if (popup.hidden) return;
      const box = field.getBoundingClientRect();
      const viewport = window.visualViewport ?? {offsetTop: 0, height: window.innerHeight};
      const above = box.top - viewport.offsetTop;
      const below = viewport.height + viewport.offsetTop - box.bottom;
      const zoom = box.width / field.offsetWidth || 1;
      // Allow for the anchor gap and a viewport margin, even with CSS zoom.
      const flip = below < (popup.scrollHeight + 16) * zoom && above > below;
      popup.classList.toggle('above', flip);
      popup.style.maxHeight = Math.max(44, (flip ? above : below) / zoom - 16) + 'px';
    }
    function setActive(option) {
      active?.removeAttribute('data-active');
      active = option;
      if (!active) {
        field.removeAttribute('aria-activedescendant');
        return;
      }
      active.toggleAttribute('data-active', true);
      field.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView({block: 'nearest'});
    }
    function expand(open) {
      popup.hidden = !open;
      field.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-expanded', String(open));
    }
    function closeList() {
      expand(false);
      setActive(null);
      describe(false);
      field.value = selected?.textContent ?? '';
      status.textContent = selected ? text.selected + field.value : '';
    }
    function select(option) {
      selected?.setAttribute('aria-selected', 'false');
      selected = option;
      selected?.setAttribute('aria-selected', 'true');
      display.textContent = selected?.textContent ?? '';
      // Give the browser a visible validation target in the right DOM order.
      // Typing a draft cannot satisfy a required choice.
      field.setCustomValidity(source.required && !option ? text.required : '');
      if (selected || source.disabled) clearError();
    }
    function commit(option) {
      select(option);
      const value = option?.dataset.value ?? '';
      if (source.value === value) return;
      source.value = value;
      source.dispatchEvent(new Event('input', {bubbles: true}));
      source.dispatchEvent(new Event('change', {bubbles: true}));
    }
    function choose(option) {
      if (composing || source.matches(':disabled') || option.hasAttribute('aria-disabled')) return;
      commit(option);
      closeList();
      field.select();
    }
    function show(query = '', keyboard = false) {
      if (composing || source.matches(':disabled')) return;
      // A single-line selection may hide the only distinguishing suffix.
      // Keep the wrapped label during list navigation, never over an edit.
      display.toggleAttribute('data-browse', !!selected && !query &&
        field.value === selected.textContent && field.scrollWidth > field.clientWidth);
      setActive(null);
      let count = 0;
      for (const option of options) {
        option.hidden = !option.textContent.toLowerCase().includes(query.toLowerCase());
        if (!option.hidden) count++;
      }
      empty.hidden = count > 0;
      const needsHelp = keyboard && !selected && count > 0;
      help.hidden = !needsHelp;
      describe(needsHelp);
      status.textContent = count ? text.found(count) : empty.textContent;
      expand(true);
      positionList();
      popup.scrollTop = !query && selected ? Math.max(0, selected.offsetTop - (popup.clientHeight - selected.offsetHeight) / 2) : 0;
    }
    function filter() {
      if (composing || document.activeElement !== field) return;
      if (!field.value) commit(null);
      show(field.value.trim());
    }
    field.addEventListener('input', filter);
    const startEdit = () => display.removeAttribute('data-browse');
    field.addEventListener('pointerdown', () => {
      pointerOpening = popup.hidden;
      if (!pointerOpening) startEdit();
    });
    field.addEventListener('mousedown', e => {
      // Prevent the browser from collapsing an existing selection after click.
      if (e.button === 0 && pointerOpening && selected) {
        e.preventDefault();
        field.focus();
      }
    });
    field.addEventListener('focus', () => {
      if (!error.hidden && !pointerOpening) return;
      show('', !pointerOpening);
      if (selected) field.select();
    });
    field.addEventListener('click', () => {
      if (popup.hidden) show();
      // The first click opens for replacement. Subsequent clicks can place the caret.
      if (pointerOpening && selected) field.select();
      pointerOpening = false;
    });
    field.addEventListener('blur', () => { pointerOpening = false; closeList(); });
    field.addEventListener('compositionstart', () => { startEdit(); composing = true; });
    field.addEventListener('compositionend', () => { composing = false; filter(); });
    // The input is the only tab stop. Pointer interaction must not blur it before click.
    toggle.addEventListener('mousedown', e => e.preventDefault());
    toggle.addEventListener('click', () => {
      if (!popup.hidden) closeList();
      else if (document.activeElement === field) show();
      else {
        pointerOpening = true;
        field.focus();
        pointerOpening = false;
      }
    });
    popup.addEventListener('mousedown', e => e.preventDefault());
    for (const option of options) option.addEventListener('click', () => choose(option));
    (window.visualViewport ?? window).addEventListener('resize', positionList);
    field.addEventListener('keydown', e => {
      if (composing || e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape' && !popup.hidden) {
        e.preventDefault();
        closeList();
        field.select();
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
        if (['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(e.key)) startEdit();
        return;
      }
      if (popup.hidden && e.key !== 'Enter') show('', true);
      const matches = options.filter(option => !option.hidden && !option.hasAttribute('aria-disabled'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!matches.length) return;
        const down = e.key === 'ArrowDown';
        const index = matches.indexOf(active ?? selected);
        if (index < 0) setActive(down ? matches[0] : matches.at(-1));
        else setActive(matches[(index + (down ? 1 : -1) + matches.length) % matches.length]);
      }
      if (e.key === 'Enter' && !popup.hidden) {
        const target = active ?? (matches.length === 1 ? matches[0] : null);
        e.preventDefault();
        if (target) choose(target);
      }
    });

    function clearError() {
      error.hidden = true;
      field.removeAttribute('aria-invalid');
    }

    function sync() {
      field.disabled = toggle.disabled = source.disabled;
      if (source.required) field.setAttribute('aria-required', 'true');
      else {
        field.removeAttribute('aria-required');
        clearError();
      }
      select(options.find(option => option.dataset.value === source.value));
      closeList();
    }
    sync();
    source.addEventListener('change', () => {
      if ((selected?.dataset.value ?? '') !== source.value) sync();
    });
    source.form?.addEventListener('reset', event => {
      // A reset button's default action can run after an event-handler microtask.
      setTimeout(() => {
        if (event.defaultPrevented) return;
        clearError();
        sync();
      }, 0);
    });
    new MutationObserver(sync).observe(source, {attributes: true, attributeFilter: ['disabled', 'required']});
    source.addEventListener('invalid', event => {
      event.preventDefault();
      error.textContent = source.validity.valueMissing ? text.required : source.validationMessage;
      error.hidden = false;
      field.setAttribute('aria-invalid', 'true');
      describe(false);
      closeList();
    });
  }

  document.querySelectorAll('select[data-combobox]').forEach(enhance);
})();
