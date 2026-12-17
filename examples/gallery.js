// Each preview belongs to its destination. Never intercept a tap or move focus.
(() => {
  const nav = document.querySelector('nav');
  let current = nav.querySelector('[data-preview]');
  function preview(link) {
    if (current === link) return;
    current.removeAttribute('data-preview');
    link.setAttribute('data-preview', '');
    current = link;
  }
  for (const link of nav.querySelectorAll('a')) {
    link.addEventListener('focus', () => preview(link));
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') preview(link);
    });
  }
  // Tab can change the visible preview below a stationary pointer. Only a
  // real movement on another row should take over again.
  nav.addEventListener('pointermove', event => {
    const link = event.target.closest('a');
    if (link && event.pointerType === 'mouse' && (event.movementX || event.movementY)) preview(link);
  });
})();
