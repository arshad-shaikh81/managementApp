// Phone bottom tab bar, built from the sidebar links so both stay in step
(function () {
  const links = [...document.querySelectorAll('#nav a')];
  if (!links.length) return;
  const bar = document.createElement('nav');
  bar.className = 'tabbar';
  links.slice(0, 5).forEach(link => {
    const tab = document.createElement('button');
    tab.type = 'button';
    const icon = link.querySelector('svg');
    if (icon) tab.appendChild(icon.cloneNode(true));
    tab.append((link.dataset.name || link.textContent).trim());
    if (link.classList.contains('active')) tab.className = 'on';
    tab.addEventListener('click', e => { e.stopPropagation(); link.click(); });
    bar.appendChild(tab);
  });
  document.body.appendChild(bar);
})();
