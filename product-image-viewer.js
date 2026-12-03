/* MAOPAPA product image viewer. Original image links remain the no-JS fallback. */
(() => {
  'use strict';
  if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  if (document.getElementById('mp-image-viewer')) return;
  const originals = Array.from(document.querySelectorAll('.product-photo img'));
  if (!originals.length) return;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const button = (text) => {
    const node = make('button', 'mp-viewer-button', text);
    node.type = 'button';
    return node;
  };
  const dialog = make('dialog', 'mp-image-viewer');
  dialog.id = 'mp-image-viewer';
  dialog.setAttribute('aria-labelledby', 'mp-viewer-title');
  dialog.setAttribute('aria-describedby', 'mp-viewer-caption mp-viewer-note');
  const header = make('div', 'mp-viewer-header');
  const title = make('h2', 'mp-viewer-title', 'Design images');
  title.id = 'mp-viewer-title';
  const closeButton = button('Close');
  closeButton.setAttribute('aria-label', 'Close image viewer');
  header.append(title, closeButton);

  const toolbar = make('div', 'mp-viewer-toolbar');
  const navigation = make('div', 'mp-viewer-navigation');
  const previous = button('Previous');
  const next = button('Next');
  previous.setAttribute('aria-label', 'Previous image');
  next.setAttribute('aria-label', 'Next image');
  navigation.append(previous, next);
  navigation.hidden = originals.length < 2;
  const counter = make('p', 'mp-viewer-counter');
  counter.setAttribute('aria-live', 'polite');
  counter.setAttribute('aria-atomic', 'true');
  const zoom = button('Zoom in');
  zoom.setAttribute('aria-pressed', 'false');
  const originalLink = make('a', 'mp-viewer-original', 'Open original');
  originalLink.target = '_blank';
  originalLink.rel = 'noopener noreferrer';
  originalLink.setAttribute('aria-label', 'Open original image in a new tab');
  toolbar.append(navigation, counter, zoom, originalLink);

  const stage = make('div', 'mp-viewer-stage');
  stage.tabIndex = 0;
  stage.setAttribute('aria-label', 'Image area. When zoomed in, scroll to explore the image.');
  const canvas = make('div', 'mp-viewer-canvas');
  stage.append(canvas);
  const footer = make('div', 'mp-viewer-footer');
  const caption = make('p', 'mp-viewer-caption');
  caption.id = 'mp-viewer-caption';
  const status = make('p', 'mp-viewer-status');
  status.setAttribute('role', 'status');
  const note = make('p', 'mp-viewer-note', 'Design preview. Not available for purchase yet.');
  note.id = 'mp-viewer-note';
  footer.append(caption, status, note);
  dialog.append(header, toolbar, stage, footer);
  document.body.append(dialog);

  let activeIndex = 0;
  let returnFocus = null;
  let savedOverflow = '';
  let zoomed = false;
  let revision = 0;
  const resetZoom = () => {
    zoomed = false;
    stage.classList.remove('is-zoomed');
    zoom.setAttribute('aria-pressed', 'false');
    zoom.textContent = 'Zoom in';
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  };
  const render = (index) => {
    activeIndex = index;
    const version = ++revision;
    const source = originals[index];
    resetZoom();
    previous.disabled = index === 0;
    next.disabled = index === originals.length - 1;
    counter.textContent = `${index + 1} / ${originals.length}`;
    caption.textContent = source.alt || 'Product design image';
    originalLink.href = source.currentSrc || source.src;
    status.textContent = 'Loading image…';
    zoom.disabled = true;
    const image = make('img', 'mp-viewer-image');
    image.alt = source.alt || 'Product design image';
    image.decoding = 'async';
    image.addEventListener('load', () => {
      if (version !== revision) return;
      status.textContent = '';
      zoom.disabled = false;
    });
    image.addEventListener('error', () => {
      if (version !== revision) return;
      image.hidden = true;
      zoom.disabled = true;
      status.textContent = 'This image could not load. Try opening the original image.';
    });
    canvas.replaceChildren(image);
    image.src = source.currentSrc || source.src;
  };
  const open = (index, trigger) => {
    if (dialog.open) return;
    returnFocus = trigger;
    render(index);
    dialog.showModal();
    savedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    closeButton.focus();
  };
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    revision += 1;
    document.documentElement.style.overflow = savedOverflow;
    resetZoom();
    canvas.replaceChildren();
    if (returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
  });
  previous.addEventListener('click', () => { if (activeIndex > 0) render(activeIndex - 1); });
  next.addEventListener('click', () => { if (activeIndex + 1 < originals.length) render(activeIndex + 1); });
  zoom.addEventListener('click', () => {
    if (zoom.disabled) return;
    zoomed = !zoomed;
    stage.classList.toggle('is-zoomed', zoomed);
    zoom.setAttribute('aria-pressed', String(zoomed));
    zoom.textContent = zoomed ? 'Zoom out' : 'Zoom in';
    stage.scrollLeft = zoomed ? stage.clientWidth / 2 : 0;
    stage.scrollTop = zoomed ? stage.clientHeight / 2 : 0;
  });
  dialog.addEventListener('keydown', (event) => {
    if (zoomed || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' && activeIndex > 0) { event.preventDefault(); render(activeIndex - 1); }
    if (event.key === 'ArrowRight' && activeIndex + 1 < originals.length) { event.preventDefault(); render(activeIndex + 1); }
  });
  const outside = (event) => {
    const bounds = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom);
  };
  let backdropStart = false;
  dialog.addEventListener('pointerdown', (event) => { backdropStart = outside(event); });
  dialog.addEventListener('click', (event) => { if (backdropStart && outside(event)) dialog.close(); backdropStart = false; });

  originals.forEach((image, index) => {
    let trigger = image.closest('a');
    if (!trigger) {
      trigger = document.createElement('a');
      trigger.href = image.currentSrc || image.src;
      image.before(trigger);
      trigger.append(image);
    }
    trigger.classList.add('mp-viewer-trigger');
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.setAttribute('aria-label', `View larger: ${image.alt || 'product design image'}`);
    const hint = make('span', 'mp-viewer-hint', 'View larger');
    hint.setAttribute('aria-hidden', 'true');
    trigger.append(hint);
    trigger.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(index, trigger);
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key === ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); open(index, trigger); }
    });
  });
})();
