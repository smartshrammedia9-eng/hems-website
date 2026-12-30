(() => {
  'use strict';
  const dialog = document.querySelector('#lightbox');
  const preview = dialog?.querySelector('img');
  if (!dialog || !preview) return;

  const photos = document.querySelectorAll('[data-lightbox]');
  if (!photos.length) return;
  let current = 0;
  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    preview.alt = photo.dataset.alt || 'Gallery image';
    preview.src = photo.dataset.lightbox;
  }
  dialog.querySelector('.prev').addEventListener('click', () => showPhoto(current - 1));
  dialog.querySelector('.next').addEventListener('click', () => showPhoto(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  photos.forEach((button, index) => {
    button.addEventListener('click', () => {
      showPhoto(index);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });
})();