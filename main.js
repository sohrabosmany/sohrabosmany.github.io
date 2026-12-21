const select = (selector) => document.querySelector(selector)
const root = document.documentElement
const header = select('.topbar')
const navigation = select('#navigation')
const menu = select('.menu')
const links = [...navigation.querySelectorAll('a')]
const sections = links.map(link => select(link.hash))
const theme = select('.theme')
const toggleAll = select('.toggle-all')
const positions = [...document.querySelectorAll('.positions details')]
const copy = select('.copy')
const email = select('.address a')
const feedback = select('.feedback')

function setTheme(night) {
  root.dataset.theme = night ? 'dark' : 'light'
  theme.title = night ? 'Switch to light mode' : 'Switch to dark mode'
  theme.setAttribute('aria-label', theme.title)
  select('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--paper').trim()
  select('meta[name="color-scheme"]').content = root.dataset.theme
}
setTheme(root.dataset.theme === 'dark')
theme.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark')
  try { localStorage.setItem('so-theme', root.dataset.theme) } catch {}
})

function showMenu(open) {
  navigation.classList.toggle('visible', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  menu.querySelector('use').setAttribute('href', open ? '#cross' : '#menu')
}
menu.addEventListener('click', () => {
  showMenu(!navigation.classList.contains('visible'))
  if (navigation.classList.contains('visible')) links[0].focus({preventScroll:true})
})
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && navigation.classList.contains('visible')) showMenu(false)
})
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) showMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('visible')) {
    showMenu(false)
    menu.focus()
  }
})
matchMedia('(max-width: 730px)').addEventListener('change', () => showMenu(false))

let scheduled = false
function updateNavigation() {
  scheduled = false
  header.classList.toggle('scrolled', scrollY > 5)
  const trigger = Math.max(header.offsetHeight + 32, innerHeight * .28)
  let active = 0
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= trigger) active = index
  })
  if (scrollY + innerHeight >= root.scrollHeight - 2) {
    const target = links.findIndex(link => link.hash === location.hash)
    active = target >= 0 && sections[target].getBoundingClientRect().top >= header.offsetHeight - 2
      ? target : sections.length - 1
  }
  links.forEach((link, index) => {
    if (active === index) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
function scheduleNavigation() {
  if (!scheduled) {
    scheduled = true
    requestAnimationFrame(updateNavigation)
  }
}
window.addEventListener('scroll', scheduleNavigation, {passive:true})
window.addEventListener('resize', scheduleNavigation)
window.addEventListener('hashchange', scheduleNavigation)
window.addEventListener('pageshow', scheduleNavigation)
updateNavigation()

function syncPositions() {
  toggleAll.textContent = positions.every(item => item.open) ? 'Collapse all' : 'Expand all'
  scheduleNavigation()
}
positions.forEach(item => item.addEventListener('toggle', syncPositions))
toggleAll.hidden = false
toggleAll.addEventListener('click', () => {
  const open = !positions.every(item => item.open)
  positions.forEach(item => item.open = open)
  syncPositions()
})
select('.role a').addEventListener('click', () => select('#chewy').open = true)
if (location.hash === '#chewy') select('#chewy').open = true
syncPositions()

for (const openButton of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(openButton.dataset.dialog)
  openButton.addEventListener('click', () => {
    dialog.showModal()
    dialog.scrollTop = 0
  })
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const {left,right,top,bottom} = dialog.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close()
  })
}

let copyReset
copy.addEventListener('click', async () => {
  clearTimeout(copyReset)
  try {
    await navigator.clipboard.writeText(email.textContent)
    feedback.textContent = 'Email copied'
    copy.querySelector('use').setAttribute('href', '#tick')
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    feedback.textContent = 'Email selected. Use Copy to save it.'
  }
  copyReset = setTimeout(() => {
    feedback.textContent = ''
    copy.querySelector('use').setAttribute('href', '#copy')
  }, 2500)
})
select('#year').textContent = new Date().getFullYear()
