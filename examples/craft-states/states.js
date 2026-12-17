const form = document.querySelector('form');
const title = document.querySelector('#name');
const error = document.querySelector('#error');
const saved = document.querySelector('#saved');
const total = document.querySelector('#total');
const save = form.querySelector('button');

function selection() {
  const selected = [...form.querySelectorAll('input:checked')];
  return {
    count: selected.length,
    minutes: selected.reduce((sum, item) => sum + Number(item.value), 0),
    articles: selected.map(item => item.parentElement.querySelector('.mark + span').textContent)
  };
}

function update() {
  const { count, minutes } = selection();
  total.textContent = count ? `已选 ${count} 篇 · ${minutes} 分钟` : '至少选择一篇文章';
  save.disabled = !count;
}

form.addEventListener('input', event => {
  if (event.target !== title) update();
  if (title.value.trim()) {
    title.removeAttribute('aria-invalid');
    error.textContent = '';
  }
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!title.value.trim()) {
    title.setAttribute('aria-invalid', 'true');
    error.textContent = '请填写清单名称，不能只输入空格。';
    title.focus();
    return;
  }
  const { articles } = selection();
  saved.textContent = `上次保存的「${title.value.trim()}」包含${articles.map(name => `《${name}》`).join('、')}。`;
});

update();
