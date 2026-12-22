(() => {
  'use strict';
  const dialog = document.querySelector('#lightbox');
  const preview = dialog?.querySelector('img');
  if (!dialog || !preview) return;

  document.querySelectorAll('[data-lightbox]').forEach(button => {
    button.addEventListener('click', () => {
      preview.src = button.dataset.lightbox;
      preview.alt = button.dataset.alt || 'Gallery image';
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });
})();