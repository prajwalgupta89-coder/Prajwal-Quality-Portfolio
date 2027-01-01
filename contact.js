// The contact details shown on the site. Leave one empty to hide it.
const WHATSAPP = '';   // country code and number, digits only
const EMAIL = '';
const INSTAGRAM = '';  // the handle, without @

const $ = id => document.getElementById(id), links = $('links'), send = $('send');
const add = (name, text, href) => {
  const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b');
  a.href = href; b.textContent = name; a.append(b, text); if (href.startsWith('https')) { a.target = '_blank'; a.rel = 'noopener'; }
  li.append(a); return li;
};
const message = () => {
  const want = [...document.querySelectorAll('#ask input:checked')].map(i => i.value), more = $('more').value.trim();
  const list = want.length > 1 ? `${want.slice(0, -1).join(', ')} and ${want.at(-1)}` : want[0];
  return [`Hi Prajwal, ${list ? `I need ${list}.` : 'I saw your portfolio.'}`, more].filter(Boolean).join('\n\n');
};
const button = (text, href) => {
  const a = document.createElement('a'); a.className = 'button'; a.textContent = text; a.target = '_blank'; a.rel = 'noopener'; a.href = href();
  for (const e of ['change', 'input']) $('ask').addEventListener(e, () => { a.href = href(); });
  send.append(a);
};
const first = [];
if (WHATSAPP) {
  const shown = WHATSAPP.replace(/^91(\d{5})(\d{5})$/, '+91 $1 $2');
  first.push(add('WhatsApp', shown, `https://wa.me/${WHATSAPP}`));
  button('Send on WhatsApp', () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`);
}
if (EMAIL) {
  first.push(add('Gmail', EMAIL, `mailto:${EMAIL}`));
  button('Send by email', () => `mailto:${EMAIL}?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(message())}`);
}
if (INSTAGRAM) first.push(add('Instagram', `@${INSTAGRAM}`, `https://www.instagram.com/${INSTAGRAM}`));
links.prepend(...first);
$('ask').hidden = !(WHATSAPP || EMAIL);
$('ask').addEventListener('submit', e => e.preventDefault());
