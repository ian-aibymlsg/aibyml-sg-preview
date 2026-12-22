const menu = document.querySelector('#toggle');
const nav = document.querySelector('#nav');
const menus = nav.querySelectorAll('details');
function closeMenusOutside(target) {
  for (const item of menus) if (!item.contains(target)) item.open = false;
}
function expand(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close ×' : 'Menu ☰';
  nav.classList.toggle('open', open);
  if (!open) closeMenusOutside(null);
}
menu.onclick = () => expand(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  closeMenusOutside(event.target);
  if (event.target.closest('a') || !event.target.closest('header')) expand(false);
});
document.addEventListener('focusin', event => {
  closeMenusOutside(event.target);
  if (!event.target.closest('header')) expand(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const active = nav.querySelector('details[open]');
  if (active) {
    active.open = false;
    active.querySelector('summary').focus();
  } else if (nav.classList.contains('open')) {
    expand(false);
    menu.focus();
  }
});
