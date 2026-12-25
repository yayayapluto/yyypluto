function initMobileDrawer(): void {
  const dialog = document.getElementById('mobile-nav-drawer') as HTMLDialogElement | null;
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');

  if (!dialog || !openBtn) return;

  function openDrawer(): void {
    if (!dialog || !openBtn || dialog.open) return;
    dialog.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer(): void {
    if (!dialog || !openBtn || !dialog.open) return;
    dialog.close();
    openBtn.setAttribute('aria-expanded', 'false');
  }

  openBtn.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);

  dialog.addEventListener('close', () => {
    openBtn.setAttribute('aria-expanded', 'false');
  });

  // Tap backdrop outside the sheet to dismiss
  dialog.addEventListener('click', (event) => {
    const sheet = dialog.querySelector('.drawer-sheet');
    if (sheet && !sheet.contains(event.target as Node)) {
      closeDrawer();
    }
  });

  // Close drawer when selecting a nav link inside
  dialog.querySelectorAll<HTMLAnchorElement>('[data-drawer-link]').forEach((link) => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  // Automatically close if resized past md breakpoint
  const mdQuery = window.matchMedia('(min-width: 768px)');
  mdQuery.addEventListener('change', (ev) => {
    if (ev.matches && dialog.open) closeDrawer();
  });
}

initMobileDrawer();
