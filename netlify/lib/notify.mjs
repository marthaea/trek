/* Optional email alert to the team when a new enquiry arrives (via Resend).
   Set RESEND_API_KEY, NOTIFY_EMAIL_TO and NOTIFY_EMAIL_FROM to turn it on.
   If they are not set, enquiries are still saved and shown in the admin portal. */

const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function notifyTeam(inq, siteUrl) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL_TO;
  const from = process.env.NOTIFY_EMAIL_FROM;
  if (!key || !to || !from) return;

  const rows = [
    ['Reference', inq.reference], ['Type', inq.type], ['Name', inq.name], ['Email', inq.email],
    ['Phone', inq.phone], ['Country', inq.country], ['Subject', inq.subject],
    ['Safari', inq.package_title], ['Start date', inq.travel_date],
    ['Travellers', inq.type === 'booking' ? `${inq.adults} adults, ${inq.children} children` : ''],
    ['Lodge style', inq.lodge_style], ['Extras', (inq.extras || []).join(', ')], ['Message', inq.message],
  ].filter(([, v]) => v);

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px">
    <h2 style="margin:0 0 12px">New ${esc(inq.type)} enquiry ${esc(inq.reference)}</h2>
    <table style="border-collapse:collapse;width:100%">${rows.map(([k, v]) =>
      `<tr><td style="padding:6px 10px;color:#666;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 10px;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
    ${siteUrl ? `<p style="margin-top:18px"><a href="${esc(siteUrl)}/admin/">Open the admin portal</a></p>` : ''}</div>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from, to: to.split(',').map((s) => s.trim()), reply_to: inq.email,
        subject: `New enquiry ${inq.reference}: ${inq.subject || inq.name}`, html,
      }),
    });
    if (!res.ok) console.error('Resend error', res.status, await res.text());
  } catch (e) {
    console.error('Notification failed', e);
  }
}
