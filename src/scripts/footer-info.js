for (const footer of document.querySelectorAll('.site-footer')) {
	const trigger = footer.querySelector('.site-footer-trigger');
	if (!trigger) continue;
	const panel = document.createElement('section');
	panel.className = 'site-footer-info';
	panel.id = 'site-footer-info';
	panel.setAttribute('role', 'dialog');
	panel.setAttribute('aria-label', 'Site information');
	panel.hidden = true;
	footer.append(panel);
	let timer;
	let start;
	const cancel = () => { clearTimeout(timer); timer = undefined; start = undefined; trigger.classList.remove('is-holding'); };
	const open = () => {
		cancel();
		if (!panel.hasChildNodes()) {
			panel.innerHTML = '<h2>Site information</h2><dl><div><dt>GitHub</dt><dd><a href="https://github.com/Yorch233/Yorch233.github.io" target="_blank" rel="noopener noreferrer">Yorch233.github.io</a></dd></div><div><dt>Version</dt><dd data-version></dd></div><div><dt>Last commit</dt><dd data-date></dd></div></dl>';
			panel.querySelector('[data-version]').textContent = footer.dataset.version || '';
			panel.querySelector('[data-date]').textContent = footer.dataset.commitDate || 'Unavailable';
		}
		panel.hidden = false;
		trigger.setAttribute('aria-expanded', 'true');
	};
	const close = () => { cancel(); panel.hidden = true; trigger.setAttribute('aria-expanded', 'false'); };
	trigger.addEventListener('pointerdown', event => {
		if (event.button !== 0 || !panel.hidden) return;
		cancel();
		trigger.classList.add('is-holding');
		start = { x: event.clientX, y: event.clientY };
		timer = setTimeout(open, 5000);
	});
	trigger.addEventListener('pointermove', event => {
		if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) cancel();
	});
	for (const type of ['pointerup', 'pointercancel', 'pointerleave']) trigger.addEventListener(type, cancel);
	trigger.addEventListener('contextmenu', event => { if (timer) event.preventDefault(); });
	trigger.addEventListener('click', event => {
		// Keyboard and assistive technology can open it without a timed hold.
		if (event.detail === 0) { if (panel.hidden) open(); else close(); }
	});
	document.addEventListener('pointerdown', event => { if (!footer.contains(event.target)) close(); });
	document.addEventListener('keydown', event => {
		if (event.key === 'Escape' && !panel.hidden) { close(); trigger.focus(); }
	});
}
