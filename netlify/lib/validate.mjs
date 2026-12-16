/* Validates and cleans an enquiry sent by the website forms. */

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const int = (v, min, max) => Math.min(Math.max(parseInt(v, 10) || 0, min), max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validateInquiry(body) {
  const errors = {};
  const type = body.type === 'booking' ? 'booking' : 'contact';
  const rec = {
    type,
    name: clean(body.name, 120),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 40),
    country: clean(body.country, 80),
    subject: clean(body.subject, 160),
    message: clean(body.message, 5000),
    package_slug: clean(body.package_slug, 120),
    package_title: clean(body.package_title, 200),
    travel_date: DATE.test(String(body.travel_date || '')) ? body.travel_date : '',
    adults: int(body.adults, 0, 50),
    children: int(body.children, 0, 50),
    lodge_style: clean(body.lodge_style, 80),
    extras: (Array.isArray(body.extras) ? body.extras : []).slice(0, 20).map((x) => clean(x, 120)).filter(Boolean),
    source_page: clean(body.source_page, 200),
  };

  if (rec.name.length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL.test(rec.email)) errors.email = 'Please enter a valid email address.';
  if (rec.phone.replace(/\D/g, '').length < 7) errors.phone = 'Please enter a phone or WhatsApp number.';
  if (type === 'contact') {
    if (rec.subject.length < 2) errors.subject = 'Please add a subject.';
    if (rec.message.length < 5) errors.message = 'Please write a short message.';
  } else {
    if (!rec.package_title) errors.package_title = 'Please choose a safari.';
    if (!rec.travel_date) errors.travel_date = 'Please choose a start date.';
    if (rec.adults < 1) errors.adults = 'At least one adult is required.';
    if (!rec.subject) rec.subject = 'Safari enquiry: ' + rec.package_title;
  }
  return { rec, errors, ok: Object.keys(errors).length === 0 };
}

/* Simple bot checks: a hidden field people never fill, and a minimum time on the page. */
export function looksLikeBot(body) {
  if (body.website) return true;
  const started = Number(body.started_at);
  if (started && Date.now() - started < 2500) return true;
  return false;
}
