(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const books = [
    ['漫长的旅程：城市植物图鉴', '自然', 'A-03', 7],
    ['山海之间', '文学', 'B-12', 0],
    ['小城里的建筑', '建筑', 'C-02', 3],
    ['夜航札记', '文学', 'B-05', 8],
    ['看见时间', '摄影', 'D-04', 0],
    ['四季厨房', '生活', 'E-09', 5]
  ];
  // Original two-ink jackets. Zoom the very same illustration in the detail view.
  function jacket(index) {
    if (index === 0) {
      const cover = make('img', '', 'binding');
      cover.alt = '';
      cover.src = '../plates/flora.svg';
      return cover;
    }
    const drawings = [
      null,
      '<circle cx="62" cy="41" r="21" fill="currentColor"/><path d="M0 94 38 61 65 82 84 70 108 84M0 104 38 71 65 92 84 80 108 94M0 114 38 81 65 102 84 90 108 104" fill="none" stroke="currentColor" stroke-width="5"/>',
      '<path d="M23 111V27H81V111H65V72a13 13 0 0 0-26 0V111Z" fill="currentColor"/>',
      '<circle cx="48" cy="53" r="29" stroke="currentColor" stroke-width="1" fill="none"/><path d="M20 71 84 34 51 75 45 61Z" fill="currentColor"/>',
      '<g fill="none" stroke="currentColor" stroke-width="5"><circle cx="51" cy="61" r="32"/><circle cx="51" cy="61" r="20"/><circle cx="51" cy="61" r="8"/></g>',
      '<path d="M13 64h80a40 40 0 0 1-80 0" fill="currentColor"/><g stroke="currentColor" stroke-width="4"><path d="M39 23V51M54 34V51M69 23V51"/></g>'
    ];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class','binding');
    svg.setAttribute('viewBox','0 0 100 140');
    svg.setAttribute('aria-hidden','true');
    const paper = ['#244782','#a84636','#dfc9a2','#192941','#e7e1d5','#8b382d'][index];
    svg.style.color = index === 2 || index === 4 ? 'var(--ink)' : '#f6e8cb';
    svg.innerHTML = '<rect width="100" height="140" fill="' + paper + '"/>' + drawings[index] +
      '<path d="M0 0H10V140H0Z" opacity=".17"/><path d="M11 0V140M24 124H81" stroke="currentColor" opacity=".75"/>';
    return svg;
  }

  function catalog() {
    const dialog = document.querySelector('dialog');
    const query = get('query');
    function show(book, i) {
      const [title, category, shelf, quantity] = book;
      get('detailTitle').textContent = title;
      get('category').textContent = category;
      get('shelf').textContent = shelf;
      get('quantity').textContent = quantity + ' 册';
      get('cover').replaceChildren(jacket(i));
      dialog.showModal();
    }
    function render() {
      const list = document.createDocumentFragment();
      books.forEach((book, i) => {
        const [name, category, shelf, quantity] = book;
        if (!name.includes(query.value.trim())) return;
        const row = make('li'), button = make('button', '', 'book');
        const title = make('span', '', 'title');
        title.append(jacket(i), make('strong', name));
        const arrow = make('span', '', 'chevron');
        arrow.setAttribute('aria-hidden', 'true');
        button.setAttribute('aria-haspopup', 'dialog');
        button.append(title, make('span', category, 'category'), make('span', shelf, 'shelf'),
          make('span', quantity ? '有现货' : '缺货', 'availability ' + (quantity ? 'available' : 'sold')), arrow);
        button.addEventListener('click', () => show(book, i));
        row.append(button);
        list.append(row);
      });
      const count = list.childElementCount;
      get('count').textContent = '馆藏 · ' + count + ' 本';
      get('announce').textContent = count ? '找到 ' + count + ' 本书' : '没有找到这本书';
      get('empty').hidden = count > 0;
      get('list').replaceChildren(list);
    }
    query.addEventListener('input', e => { if (!e.isComposing) render(); });
    query.addEventListener('compositionend', render);
    get('reset').addEventListener('click', () => { query.value = ''; render(); query.focus(); });
    render();
  }

  function arrivals() {
    const store = get('store'), title = get('title'), qty = get('qty'), message = get('message');
    const validate = field => {
      const warning = field === title ? (!title.value.trim() && '请填写书名。') :
        (!(Number.isSafeInteger(qty.valueAsNumber) && qty.valueAsNumber > 0) && '请填正整数。');
      get(field.id + 'Error').textContent = warning || '';
      field.setAttribute('aria-invalid', String(!!warning));
      return !warning;
    };
    // Native selects do not expose the width of the painted string. Reserve
    // the actual arrow gutter and repeat the full name only when space runs out.
    const measure = document.createElement('canvas').getContext('2d');
    function updateStore() {
      const style = getComputedStyle(store), copy = get('storeCopy');
      const room = store.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (measure) measure.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      copy.hidden = !!measure && measure.measureText(store.value).width <= room;
      copy.textContent = copy.hidden ? '' : store.value;
    }
    new ResizeObserver(updateStore).observe(store);
    store.addEventListener('change', updateStore);
    document.fonts.ready.then(updateStore);
    get('stock').addEventListener('input', e => {
      message.textContent = '';
      if (e.target.getAttribute('aria-invalid') === 'true') validate(e.target);
    });
    get('stock').addEventListener('submit', e => {
      e.preventDefault();
      const errors = [title, qty].filter(field => !validate(field));
      if (errors.length) {
        message.textContent = '';
        errors[0].focus();
        return;
      }
      const li = make('li'), log = get('log');
      li.append(make('small', store.value), make('strong', title.value.trim()), make('span', qty.value + ' 册', 'order'));
      log.prepend(li);
      get('empty').hidden = true;
      get('total').textContent = log.childElementCount + ' 笔';
      message.textContent = '已登记 ' + qty.value + ' 册';
    });
  }
  if (get('query')) catalog();
  if (get('stock')) arrivals();
})();
