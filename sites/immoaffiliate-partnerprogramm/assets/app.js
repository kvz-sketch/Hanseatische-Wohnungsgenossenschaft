// Alle Seiten: Links und Menü
const cfg = window.IMMO_CONFIG || {}
const $ = (id) => document.getElementById(id)

// Links aus config.js. Ohne Adresse: in der Navigation ausgeblendet, im Text reiner Text.
for (const a of document.querySelectorAll('[data-link]')) {
  const url = cfg[a.dataset.link]
  if (!url) continue
  a.href = url
  a.hidden = false
  a.target = '_blank'
  a.rel = 'noopener'
}

const nav = $('nav')
const menu = document.querySelector('.menu')
const setMenu = (open) => {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false))
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false))
