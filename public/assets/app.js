const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const services = navigation.querySelector('details');
document.documentElement.classList.add('enhanced');

function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  if (!open) services.open = false;
}

toggle.addEventListener('click', () => {
  showMenu(toggle.getAttribute('aria-expanded') !== 'true');
});

function closeOutside(target) {
  if (!services.contains(target)) services.open = false;
  if (!navigation.contains(target) && !toggle.contains(target)) showMenu(false);
}

document.addEventListener('click', event => closeOutside(event.target));
document.addEventListener('focusin', event => closeOutside(event.target));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (services.open) {
    services.open = false;
    services.querySelector('summary').focus();
  } else if (toggle.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    toggle.focus();
  }
});

function setupViewer(machine) {
  const pins = machine.querySelectorAll('.pin');
  const views = machine.querySelectorAll('[data-view]');
  const dialog = machine.querySelector('dialog');
  const slider = dialog.querySelector('input');
  const stage = dialog.querySelector('.zoom-stage');
  const render = machine.querySelector('.machine-stage .render');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');

  // Vista previa breve del corte, interrumpible al explorar el equipo.
  const cutaway = render.querySelector('img:last-child');
  if (cutaway.animate && cutaway.decode && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    cutaway.decode().then(() => {
      if (machine.matches(':focus-within, .cutaway') || dialog.open) return;
      const preview = cutaway.animate([
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', offset: .4 },
        { clipPath: 'inset(0 0% 0 0)', offset: .6 },
        { clipPath: 'inset(0 0% 0 100%)' }
      ], { duration: 2200, easing: 'ease-in-out' });
      const interrupt = () => preview.cancel();
      machine.addEventListener('pointerdown', interrupt, { once: true });
      machine.addEventListener('focusin', interrupt, { once: true });
      preview.onfinish = preview.oncancel = () => {
        machine.removeEventListener('pointerdown', interrupt);
        machine.removeEventListener('focusin', interrupt);
      };
    }).catch(() => {
      machine.querySelector('.viewer-bar').remove();
    });
  }

  function markPart(active) {
    for (const pin of pins) {
      const selected = active === pin;
      pin.setAttribute('aria-expanded', String(selected));
      document.getElementById(pin.getAttribute('aria-controls')).hidden = !selected;
    }
  }

  for (const pin of pins) {
    pin.addEventListener('click', () => {
      markPart(pin.getAttribute('aria-expanded') === 'false' ? pin : null);
    });
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('.point')) markPart(null);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.point:has([aria-expanded="true"])')) markPart(null);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') markPart(null);
  });

  for (const view of views) {
    view.addEventListener('click', () => {
      for (const option of views) option.setAttribute('aria-pressed', String(view === option));
      machine.classList.toggle('cutaway', view.dataset.view === 'interior');
    });
  }

  machine.addEventListener('pointermove', event => {
    if (!motion.matches || dialog.open) return;
    const bounds = machine.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    render.style.transform = `perspective(1100px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg)`;
  });
  machine.addEventListener('pointerleave', () => {
    render.style.removeProperty('transform');
  });

  function compare() {
    stage.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% de vista interior');
  }

  machine.querySelector('.expand').addEventListener('click', () => {
    dialog.showModal();
    slider.focus();
  });
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  slider.addEventListener('input', compare);
  compare();
}

const viewer = document.querySelector('.machine');
if (viewer) setupViewer(viewer);

function addCopyAction(container, source, label, confirmation) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'inquiry-copy';
  button.textContent = label;
  const status = document.createElement('span');
  status.className = 'inquiry-status';
  status.setAttribute('role', 'status');
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(source.textContent);
      status.textContent = confirmation;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Use la opción Copiar de su dispositivo para copiar el texto seleccionado.';
    }
  });
  container.append(button, status);
}

for (const entry of document.querySelectorAll('.inquiry-entry')) {
  const address = entry.querySelector('.inquiry-email');
  addCopyAction(entry, address, 'Copiar dirección', 'Dirección copiada.');
}

function setupDrafts(directory) {
  const choices = [...directory.querySelectorAll('.inquiry-choice')];
  const url = new URL(window.location.href);
  const requested = url.searchParams.get('departamento');
  const initial = choices.find(choice => choice.querySelector('.inquiry-select').hash === url.hash)
    || choices.find(choice => choice.dataset.department === requested);

  function select(active) {
    for (const choice of choices) {
      const link = choice.querySelector('.inquiry-select');
      const draft = document.querySelector(link.hash);
      const current = choice === (active || choices[0]);
      choice.classList.toggle('is-selected', choice === active);
      link.setAttribute('aria-current', String(current));
      draft.hidden = !current;
    }
  }

  for (const choice of choices) {
    const link = choice.querySelector('.inquiry-select');
    const draft = document.querySelector(link.hash);
    const message = draft.querySelector('.inquiry-message');
    const actions = draft.querySelector('.inquiry-actions');
    const email = actions.querySelector('a');
    const subject = draft.querySelector('h2').textContent;
    const body = message.textContent.replaceAll('\n', '\r\n');
    email.href += `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    email.textContent = 'Abrir borrador';
    addCopyAction(actions, message, 'Copiar mensaje', 'Mensaje copiado.');

    link.addEventListener('click', event => {
      event.preventDefault();
      select(choice);
      url.searchParams.set('departamento', choice.dataset.department);
      url.hash = '';
      history.replaceState(null, '', url);
      draft.focus({ preventScroll: true });
      draft.scrollIntoView({ block: 'nearest' });
    });
  }

  select(initial);
}

const inquiryDirectory = document.querySelector('.inquiry-layout');
if (inquiryDirectory) setupDrafts(inquiryDirectory);
