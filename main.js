const menu = document.getElementById('menu')
const nav = document.getElementById('nav')
const toggleMenu = open => {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  menu.textContent = open ? '×' : '☰'
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')))
nav.addEventListener('click', () => toggleMenu(false))
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus() }
})

const form = document.getElementById('request')
if (form) {
  const notes = {
    'Appraiser': 'For panel questions, use Appraiser Sign-up or Appraiser Login on the home page. Send a message here for anything else.',
    'Borrower or homeowner': 'Your lender ordered the appraisal and can give you its status and a copy, so please ask them first.'
  }
  const note = document.getElementById('note')
  const result = document.getElementById('result')
  const button = form.querySelector('button')
  const role = document.getElementById('role')
  role.addEventListener('change', () => {
    note.textContent = notes[role.value] || ''
    note.hidden = !note.textContent
  })
  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (!form.hasAttribute('action')) {
      result.textContent = 'The form is not available right now. Please email info@amclinks.com or call 866-439-9546.'
      return
    }
    button.disabled = true
    result.textContent = 'Sending…'
    try {
      const data = Object.fromEntries(new FormData(form))
      if (!data._gotcha) {
        if (data.county) data.message += '\n\nCounty or city: ' + data.county
        const fields = ['sender_type', 'firstname', 'lastname', 'company', 'email', 'phone', 'state', 'message']
          .map(name => ({ objectTypeId: '0-1', name, value: name === 'sender_type' ? data.role : data[name] }))
          .filter(field => field.value)
        const sent = await fetch(form.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields, context: { pageUri: location.origin + location.pathname, pageName: document.title } })
        })
        if (!sent.ok) throw new Error(sent.status)
      }
      form.reset()
      note.hidden = true
      result.textContent = 'Thank you. Your message was sent, and our team will reply by email.'
    } catch {
      result.textContent = 'Your message was not sent. Please email info@amclinks.com or call 866-439-9546.'
    }
    button.disabled = false
  })
}
