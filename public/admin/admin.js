/* ==========================================================================
   Trek Uganda Wildlife Safaris: Enquiries admin portal
   Talks to /api/admin/* (Netlify Functions). The session lives in an
   HttpOnly cookie, so nothing sensitive is kept in the browser's storage.
   ========================================================================== */
(function () {
  'use strict';

  var API = '/api/admin';
  var S = (window.TREK_UGANDA_DATA && window.TREK_UGANDA_DATA.settings) || {};
  var STATUS = {
    new: { label: 'New', tone: 'sun' },
    contacted: { label: 'Contacted', tone: 'amber' },
    quoted: { label: 'Quote sent', tone: 'blue' },
    booked: { label: 'Booked', tone: 'green' },
    closed: { label: 'Closed', tone: 'grey' },
    spam: { label: 'Spam', tone: 'grey' }
  };
  var PAGE = 40;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var state = { type: '', status: '', q: '', offset: 0, items: [], total: 0, openId: null, lastNew: null };

  /* ---------- API ---------- */
  function api(path, opts) {
    opts = opts || {};
    var headers = { 'x-requested-with': 'trek-admin' };
    if (opts.body) headers['content-type'] = 'application/json';
    return fetch(API + path, {
      method: opts.method || 'GET',
      headers: headers,
      credentials: 'same-origin',
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.status === 401 && path.indexOf('/session') !== 0) { showLogin(); throw new Error('signed-out'); }
        if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: res.status });
        return data;
      });
    });
  }

  function toast(msg, bad) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = 'toast is-on' + (bad ? ' is-bad' : '');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { t.className = 'toast'; }, 2600);
  }

  /* ---------- Formatting ---------- */
  function when(iso) {
    var d = new Date(iso), diff = (Date.now() - d) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' h ago';
    if (diff < 86400 * 7) return Math.floor(diff / 86400) + ' d ago';
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fullDate(iso) {
    return new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function travelDate(s) {
    if (!s) return '';
    var d = new Date(s + 'T00:00:00');
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function pill(status) {
    var s = STATUS[status] || STATUS.new;
    return '<span class="pill tone-' + s.tone + '">' + esc(s.label) + '</span>';
  }
  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toUpperCase();
  }
  function digits(phone) { return String(phone || '').replace(/[^\d]/g, ''); }

  /* ---------- Sign in / out ---------- */
  function showLogin() {
    $('#app').hidden = true;
    $('#login').hidden = false;
    $('#login-form').hidden = false;
    $('#mfa-form').hidden = true;
    closeDrawer(); closeSecurity();
    document.title = 'Sign in | Trek Uganda Admin';
    setTimeout(function () { $('#login-password').focus(); }, 50);
    stopPolling();
  }
  function showMfa() {
    $('#app').hidden = true;
    $('#login').hidden = false;
    $('#login-form').hidden = true;
    $('#mfa-form').hidden = false;
    setRecoveryMode(false);
    $('#mfa-error').hidden = true;
    document.title = 'Verify | Trek Uganda Admin';
    setTimeout(function () { $('#mfa-code').focus(); }, 50);
  }
  function showApp() {
    $('#login').hidden = true;
    $('#app').hidden = false;
    loadAll();
    loadNotice();
    startPolling();
  }

  $('#login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var pw = $('#login-password').value;
    var err = $('#login-error'), btn = $('#login-btn');
    err.hidden = true;
    if (!pw) { err.textContent = 'Please enter the password.'; err.hidden = false; return; }
    btn.disabled = true; btn.textContent = 'Signing in…';
    api('/session', { method: 'POST', body: { password: pw } }).then(function (res) {
      $('#login-password').value = '';
      if (res.mfa) showMfa(); else showApp();
    }).catch(function (e2) {
      err.textContent = e2.message; err.hidden = false;
      if (e2.status === 429) $('#login-password').value = '';
    }).then(function () { btn.disabled = false; btn.textContent = 'Sign in'; });
  });

  var recoveryMode = false;
  function setRecoveryMode(on) {
    recoveryMode = on;
    var input = $('#mfa-code');
    input.value = '';
    input.setAttribute('inputmode', on ? 'text' : 'numeric');
    input.setAttribute('autocomplete', on ? 'off' : 'one-time-code');
    input.placeholder = on ? 'xxxxx-xxxxx' : '123 456';
    $('#mfa-label').textContent = on ? 'Recovery code' : 'Authentication code';
    $('#mfa-hint').textContent = on
      ? 'Enter one of the recovery codes you saved when you turned on two-step verification. Each code works once.'
      : 'Open your authenticator app and enter the 6-digit code for Trek Uganda Admin.';
    $('#mfa-switch').textContent = on ? 'Use the authenticator app instead' : 'Lost your phone? Use a recovery code';
  }
  $('#mfa-switch').addEventListener('click', function () { setRecoveryMode(!recoveryMode); $('#mfa-code').focus(); });
  $('#mfa-cancel').addEventListener('click', function () { api('/session', { method: 'DELETE' }).catch(function () {}).then(showLogin); });
  $('#mfa-code').addEventListener('input', function () {
    if (!recoveryMode) {
      this.value = this.value.replace(/[^\d]/g, '').slice(0, 6);
      if (this.value.length === 6) $('#mfa-form').requestSubmit();
    }
  });

  $('#mfa-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var code = $('#mfa-code').value.trim();
    var err = $('#mfa-error'), btn = $('#mfa-btn');
    err.hidden = true;
    if (!code) { err.textContent = 'Please enter the code.'; err.hidden = false; return; }
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = 'Checking…';
    api('/session/verify', { method: 'POST', body: { code: code } }).then(function (res) {
      $('#mfa-code').value = '';
      showApp();
      if (res.method === 'recovery') {
        toast('Signed in with a recovery code. ' + res.recovery_left + ' left.', res.recovery_left <= 2);
      }
    }).catch(function (e2) {
      $('#mfa-code').value = '';
      if (e2.status === 401 && /password again/.test(e2.message)) { showLogin(); $('#login-error').textContent = e2.message; $('#login-error').hidden = false; return; }
      if (e2.status === 429) { showLogin(); $('#login-error').textContent = e2.message; $('#login-error').hidden = false; return; }
      err.textContent = e2.message; err.hidden = false;
      $('#mfa-code').focus();
    }).then(function () { btn.disabled = false; btn.textContent = 'Verify and sign in'; });
  });

  $('#logout-btn').addEventListener('click', function () {
    api('/session', { method: 'DELETE' }).catch(function () {}).then(showLogin);
  });

  /* ---------- Stats ---------- */
  function loadStats() {
    return api('/inquiries/stats').then(function (s) {
      var tiles = [
        { key: 'new', label: 'New', n: s.byStatus.new, hint: 'Waiting for a reply' },
        { key: 'contacted', label: 'Contacted', n: s.byStatus.contacted, hint: 'In conversation' },
        { key: 'quoted', label: 'Quote sent', n: s.byStatus.quoted, hint: 'Awaiting decision' },
        { key: 'booked', label: 'Booked', n: s.byStatus.booked, hint: 'Confirmed trips' },
        { key: '', label: 'This week', n: s.week, hint: s.total + ' in total' }
      ];
      $('#stats').innerHTML = tiles.map(function (t) {
        var active = state.status === t.key && t.key !== '' ? ' is-active' : '';
        return '<button type="button" class="stat' + active + (t.key === 'new' && t.n ? ' has-new' : '') + '" data-status="' + t.key + '">' +
          '<span class="stat-label">' + esc(t.label) + '</span><strong>' + t.n + '</strong><span class="stat-hint">' + esc(t.hint) + '</span></button>';
      }).join('');
      var n = s.byStatus.new;
      document.title = (n ? '(' + n + ') ' : '') + 'Enquiries | Trek Uganda Admin';
      if (state.lastNew !== null && n > state.lastNew) toast(n - state.lastNew === 1 ? 'A new enquiry just arrived' : (n - state.lastNew) + ' new enquiries arrived');
      state.lastNew = n;
    });
  }

  $('#stats').addEventListener('click', function (e) {
    var b = e.target.closest('.stat');
    if (!b) return;
    var s = b.dataset.status;
    state.status = state.status === s ? '' : s;
    $('#status-filter').value = state.status;
    loadAll();
  });

  /* ---------- List ---------- */
  function query() {
    var p = new URLSearchParams();
    if (state.type) p.set('type', state.type);
    if (state.status) p.set('status', state.status);
    if (state.q) p.set('q', state.q);
    p.set('limit', PAGE);
    p.set('offset', state.offset);
    return '?' + p.toString();
  }

  function loadList(append) {
    if (!append) { state.offset = 0; $('#list').classList.add('is-loading'); }
    return api('/inquiries' + query()).then(function (res) {
      state.total = res.total;
      state.items = append ? state.items.concat(res.items) : res.items;
      renderList();
      $('#updated-at').textContent = 'Updated ' + new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    }).finally(function () { $('#list').classList.remove('is-loading'); });
  }

  function loadAll() {
    return Promise.all([loadStats(), loadList(false)]).catch(function (e) {
      if (e.message !== 'signed-out') toast('Could not load enquiries. ' + e.message, true);
    });
  }

  function renderList() {
    var list = $('#list');
    if (!state.items.length) {
      list.innerHTML = '<div class="empty"><div class="empty-art" aria-hidden="true"></div><h3>' +
        (state.q || state.status || state.type ? 'Nothing matches these filters' : 'No enquiries yet') + '</h3><p class="muted">' +
        (state.q || state.status || state.type ? 'Try clearing the search or choosing another status.' : 'New messages from the Contact and Plan-your-safari forms will appear here.') + '</p></div>';
      $('#more-btn').hidden = true;
      return;
    }
    list.innerHTML = '<div class="row row-head" aria-hidden="true"><span>From</span><span>Enquiry</span><span>Travel</span><span>Received</span><span>Status</span></div>' +
      state.items.map(function (it) {
        var about = it.type === 'booking' ? it.package_title : it.subject;
        var travel = it.type === 'booking'
          ? esc(travelDate(it.travel_date)) + '<small>' + it.adults + ' adult' + (it.adults === 1 ? '' : 's') + (it.children ? ', ' + it.children + ' child' + (it.children === 1 ? '' : 'ren') : '') + '</small>'
          : '<small class="muted">Message</small>';
        return '<button type="button" class="row' + (it.status === 'new' ? ' is-new' : '') + (state.openId === it.id ? ' is-open' : '') + '" data-id="' + it.id + '">' +
          '<span class="who"><span class="avatar">' + esc(initials(it.name)) + '</span><span><strong>' + esc(it.name) + '</strong><small>' + esc(it.email) + '</small></span></span>' +
          '<span class="about"><span class="type type-' + it.type + '">' + (it.type === 'booking' ? 'Safari' : 'Message') + '</span><span class="about-text">' + esc(about) + '</span><small>' + esc(it.reference) + (it.country ? ' · ' + esc(it.country) : '') + '</small></span>' +
          '<span class="travel">' + travel + '</span>' +
          '<span class="received" title="' + esc(fullDate(it.created_at)) + '">' + esc(when(it.created_at)) + '</span>' +
          '<span class="st">' + pill(it.status) + '</span>' +
          '</button>';
      }).join('');
    $('#more-btn').hidden = state.items.length >= state.total;
  }

  $('#list').addEventListener('click', function (e) {
    var r = e.target.closest('.row[data-id]');
    if (r) openDrawer(Number(r.dataset.id));
  });
  $('#more-btn').addEventListener('click', function () { state.offset += PAGE; loadList(true); });

  $('#type-seg').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    $$('#type-seg button').forEach(function (x) { x.classList.toggle('is-active', x === b); });
    state.type = b.dataset.type;
    loadList(false);
  });
  $('#status-filter').addEventListener('change', function () { state.status = this.value; loadAll(); });
  var searchTimer;
  $('#search').addEventListener('input', function () {
    var v = this.value.trim();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { state.q = v; loadList(false); }, 300);
  });
  $('#refresh-btn').addEventListener('click', function () { loadAll().then(function () { toast('Up to date'); }); });

  /* ---------- Detail drawer ---------- */
  function openDrawer(id) {
    var it = state.items.filter(function (x) { return x.id === id; })[0];
    state.openId = id;
    $$('.row.is-open').forEach(function (r) { r.classList.remove('is-open'); });
    var row = $('.row[data-id="' + id + '"]');
    if (row) row.classList.add('is-open');
    renderDrawer(it);
    $('#drawer').classList.add('is-open');
    $('#drawer').setAttribute('aria-hidden', 'false');
    $('#scrim').hidden = false;
    document.body.classList.add('drawer-open');
    // Refresh from the server in case it changed.
    api('/inquiries/' + id).then(function (fresh) { replaceItem(fresh); if (state.openId === id) renderDrawer(fresh); }).catch(function () {});
  }
  function closeDrawer() {
    state.openId = null;
    $('#drawer').classList.remove('is-open');
    $('#drawer').setAttribute('aria-hidden', 'true');
    $('#scrim').hidden = true;
    document.body.classList.remove('drawer-open');
    $$('.row.is-open').forEach(function (r) { r.classList.remove('is-open'); });
  }
  $('#scrim').addEventListener('click', function () { closeDrawer(); closeSecurity(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (state.openId) closeDrawer(); else closeSecurity();
  });

  function replaceItem(fresh) {
    state.items = state.items.map(function (x) { return x.id === fresh.id ? fresh : x; });
    renderList();
  }

  function detailRow(label, value) {
    if (value === '' || value == null) return '';
    return '<div class="d-row"><dt>' + esc(label) + '</dt><dd>' + value + '</dd></div>';
  }

  function renderDrawer(it) {
    if (!it) return;
    var waText = 'Hello ' + it.name.split(' ')[0] + ', thank you for contacting Trek Uganda Wildlife Safaris about ' +
      (it.type === 'booking' ? 'the ' + it.package_title : '"' + it.subject + '"') + ' (ref ' + it.reference + ').';
    var mailSubject = 'Re: ' + (it.subject || 'Your safari enquiry') + ' [' + it.reference + ']';
    var mailBody = 'Dear ' + it.name.split(' ')[0] + ',\n\nThank you for your enquiry (' + it.reference + ').\n\n\n\nWarm regards,\nTrek Uganda Wildlife Safaris' + (S.contactPhone ? '\n' + S.contactPhone : '');
    var phoneDigits = digits(it.phone);

    $('#drawer-body').innerHTML =
      '<div class="d-head">' +
        '<button type="button" class="icon-btn" id="d-close" aria-label="Close">' +
          '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        '<span class="type type-' + it.type + '">' + (it.type === 'booking' ? 'Safari enquiry' : 'Message') + '</span>' +
        '<h2 id="d-title">' + esc(it.name) + '</h2>' +
        '<p class="muted">' + esc(it.reference) + ' · received ' + esc(fullDate(it.created_at)) + '</p>' +
      '</div>' +

      '<div class="d-actions">' +
        '<a class="btn btn-sun" href="mailto:' + esc(it.email) + '?subject=' + encodeURIComponent(mailSubject) + '&body=' + encodeURIComponent(mailBody) + '">Reply by email</a>' +
        (phoneDigits ? '<a class="btn btn-wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + phoneDigits + '?text=' + encodeURIComponent(waText) + '">WhatsApp</a>' : '') +
        (phoneDigits ? '<a class="btn btn-ghost" href="tel:' + esc(it.phone.replace(/[^\d+]/g, '')) + '">Call</a>' : '') +
      '</div>' +

      '<div class="d-block"><h3>Status</h3><div class="status-picker" id="status-picker">' +
        Object.keys(STATUS).map(function (k) {
          return '<button type="button" data-s="' + k + '" class="tone-' + STATUS[k].tone + (it.status === k ? ' is-active' : '') + '">' + esc(STATUS[k].label) + '</button>';
        }).join('') +
      '</div></div>' +

      '<div class="d-block"><h3>Details</h3><dl>' +
        detailRow('Email', '<a href="mailto:' + esc(it.email) + '">' + esc(it.email) + '</a>') +
        detailRow('Phone', esc(it.phone)) +
        detailRow('Country', esc(it.country)) +
        (it.type === 'booking'
          ? detailRow('Safari', esc(it.package_title)) +
            detailRow('Start date', esc(travelDate(it.travel_date))) +
            detailRow('Travellers', it.adults + ' adult' + (it.adults === 1 ? '' : 's') + (it.children ? ', ' + it.children + ' child' + (it.children === 1 ? '' : 'ren') : '')) +
            detailRow('Lodge style', esc(it.lodge_style)) +
            detailRow('Extras', (it.extras || []).length ? (it.extras || []).map(esc).join(', ') : 'None')
          : detailRow('Subject', esc(it.subject))) +
      '</dl></div>' +

      (it.message ? '<div class="d-block"><h3>' + (it.type === 'booking' ? 'Special requests' : 'Message') + '</h3><p class="message">' + esc(it.message) + '</p></div>' : '') +

      '<div class="d-block"><h3>Team notes <small class="muted">(only visible here)</small></h3>' +
        '<textarea id="d-notes" rows="5" placeholder="e.g. Sent permit availability on 12 Jan, waiting for dates">' + esc(it.admin_notes) + '</textarea>' +
        '<div class="notes-foot"><span class="muted" id="notes-state"></span><button type="button" class="btn btn-dark" id="save-notes">Save notes</button></div></div>' +

      '<div class="d-foot"><span class="muted">Last updated ' + esc(when(it.updated_at)) + '</span>' +
        '<button type="button" class="link-danger" id="d-delete">Delete enquiry</button></div>';

    $('#d-close').addEventListener('click', closeDrawer);

    $('#status-picker').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.classList.contains('is-active')) return;
      var s = b.dataset.s;
      api('/inquiries/' + it.id, { method: 'PATCH', body: { status: s } }).then(function (fresh) {
        replaceItem(fresh); renderDrawer(fresh); loadStats();
        toast('Marked as ' + STATUS[s].label.toLowerCase());
      }).catch(function (e2) { if (e2.message !== 'signed-out') toast(e2.message, true); });
    });

    var notes = $('#d-notes');
    notes.addEventListener('input', function () { $('#notes-state').textContent = 'Unsaved changes'; });
    $('#save-notes').addEventListener('click', function () {
      api('/inquiries/' + it.id, { method: 'PATCH', body: { admin_notes: notes.value } }).then(function (fresh) {
        replaceItem(fresh);
        $('#notes-state').textContent = 'Saved';
        toast('Notes saved');
      }).catch(function (e2) { if (e2.message !== 'signed-out') toast(e2.message, true); });
    });

    $('#d-delete').addEventListener('click', function () {
      if (!window.confirm('Delete the enquiry from ' + it.name + ' (' + it.reference + ')? This cannot be undone.')) return;
      api('/inquiries/' + it.id, { method: 'DELETE' }).then(function () {
        closeDrawer();
        state.items = state.items.filter(function (x) { return x.id !== it.id; });
        state.total = Math.max(0, state.total - 1);
        renderList(); loadStats();
        toast('Enquiry deleted');
      }).catch(function (e2) { if (e2.message !== 'signed-out') toast(e2.message, true); });
    });
  }

  /* ---------- Security panel ---------- */
  var sec = { data: null, view: '', setup: null, codes: null };
  var ACTIONS = {
    signed_in: 'Signed in', signed_out: 'Signed out', password_failed: 'Wrong password', code_failed: 'Wrong code',
    locked: 'Sign-in paused', status_changed: 'Status changed', notes_saved: 'Notes saved', deleted: 'Enquiry deleted',
    exported: 'Exported CSV', twofa_on: 'Two-step verification on', twofa_off: 'Two-step verification off',
    recovery_new: 'New recovery codes', session_revoked: 'Device signed out', sessions_revoked: 'Other devices signed out'
  };
  var WARN = { password_failed: 1, code_failed: 1, locked: 1, twofa_off: 1, deleted: 1 };

  function device(ua) {
    ua = ua || '';
    var b = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox'
      : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
    var o = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows'
      : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
    return b + (o ? ' on ' + o : '');
  }

  function loadNotice() {
    return api('/security').then(function (d) { sec.data = d; renderNotice(); }).catch(function () {});
  }
  function renderNotice() {
    var t = sec.data && sec.data.twofa, n = $('#notice');
    if (!t) { n.hidden = true; return; }
    var html = '';
    if (t.skip_active) html = '<strong>ADMIN_SKIP_2FA is switched on.</strong> Anyone with the password can sign in without a code. Remove it in Netlify and redeploy as soon as you can.';
    else if (!t.enabled) html = '<strong>Two-step verification is off.</strong> Turn it on so a leaked password alone cannot open the inbox.';
    else if (t.recovery_left <= 2) html = '<strong>Only ' + t.recovery_left + ' recovery code' + (t.recovery_left === 1 ? '' : 's') + ' left.</strong> Make new ones so you are not locked out if you lose your phone.';
    n.className = 'notice' + (t.skip_active ? ' is-bad' : '');
    n.innerHTML = html ? '<span>' + html + '</span><button type="button" class="btn btn-dark" id="notice-btn">Open security</button>' : '';
    n.hidden = !html;
    var b = $('#notice-btn');
    if (b) b.addEventListener('click', openSecurity);
  }

  function openSecurity() {
    closeDrawer();
    sec.view = ''; sec.setup = null; sec.codes = null;
    $('#sec-drawer').classList.add('is-open');
    $('#sec-drawer').setAttribute('aria-hidden', 'false');
    $('#scrim').hidden = false;
    document.body.classList.add('drawer-open');
    $('#sec-body').innerHTML = '<p class="muted">Loading…</p>';
    refreshSecurity();
  }
  function closeSecurity() {
    var d = $('#sec-drawer');
    if (!d.classList.contains('is-open')) return;
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    sec.setup = null; sec.codes = null;
    if (!state.openId) { $('#scrim').hidden = true; document.body.classList.remove('drawer-open'); }
  }
  function refreshSecurity() {
    return api('/security').then(function (d) { sec.data = d; renderNotice(); renderSecurity(); })
      .catch(function (e) { if (e.message !== 'signed-out') toast(e.message, true); });
  }
  $('#security-btn').addEventListener('click', openSecurity);

  function pwField(id, label) {
    return '<label class="field"><span>' + (label || 'Your admin password') + '</span><input type="password" id="' + id + '" autocomplete="current-password" /></label>';
  }
  function codeField(id, label) {
    return '<label class="field"><span>' + (label || '6-digit code from your app') + '</span><input type="text" id="' + id + '" inputmode="numeric" autocomplete="one-time-code" maxlength="14" class="code-input" placeholder="123 456" /></label>';
  }

  function renderSecurity() {
    var d = sec.data;
    if (!d) return;
    var t = d.twofa, p = d.policy, h = '';

    h += '<div class="d-head"><button type="button" class="icon-btn" id="sec-close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<span class="type type-contact">Security</span><h2 id="sec-title">Keep the portal safe</h2>' +
      '<p class="muted">Sessions end after ' + (p.idle_minutes / 60) + ' hours without activity or ' + p.session_hours + ' hours in total. ' +
      p.max_fails + ' wrong passwords or codes pause sign-in from that network for ' + p.lock_minutes + ' minutes.</p></div>';

    /* Two-step verification */
    h += '<section class="sec-card"><div class="sec-card-head"><div><h3>Two-step verification</h3>' +
      '<p class="muted">After the password, the portal also asks for a code from an app on your phone.</p></div>' +
      (t.enabled ? '<span class="pill tone-green">On</span>' : '<span class="pill tone-sun">Off</span>') + '</div>';

    if (sec.codes) {
      h += '<div class="codes-box"><p><strong>Save these recovery codes now.</strong> Each one lets you sign in once if you lose your phone. ' +
        'They will not be shown again. Keep them somewhere safe, away from this computer, such as a password manager or printed paper.</p>' +
        '<ol class="codes">' + sec.codes.map(function (c) { return '<li><code>' + esc(c) + '</code></li>'; }).join('') + '</ol>' +
        '<div class="row-btns"><button type="button" class="btn btn-ghost" id="codes-copy">Copy</button>' +
        '<button type="button" class="btn btn-ghost" id="codes-download">Download .txt</button>' +
        '<button type="button" class="btn btn-dark" id="codes-done">I have saved them</button></div></div>';
    } else if (sec.setup) {
      h += '<ol class="steps">' +
        '<li><strong>Install an authenticator app</strong> on your phone: Google Authenticator, Microsoft Authenticator, 1Password or similar.</li>' +
        '<li><strong>Scan this QR code</strong> with the app (tap + or "Add account").<div class="qr">' + sec.setup.qr + '</div>' +
        '<span class="muted small">Cannot scan? Choose "enter a setup key" and type: <code class="key">' + esc(sec.setup.secret) + '</code></span></li>' +
        '<li><strong>Confirm</strong> with the 6-digit code the app shows and your password.</li></ol>' +
        '<form id="enable-form" class="sec-form" novalidate>' + codeField('en-code') + pwField('en-pw') +
        '<p class="login-error" id="en-err" hidden></p>' +
        '<div class="row-btns"><button type="button" class="btn btn-ghost" id="setup-cancel">Cancel</button><button type="submit" class="btn btn-sun">Turn on</button></div></form>';
    } else if (sec.view === 'disable') {
      h += '<form id="disable-form" class="sec-form" novalidate><p class="muted">Turning this off makes the password the only lock on the inbox.</p>' +
        (t.skip_active ? '' : codeField('dis-code', 'Code from your app, or a recovery code')) + pwField('dis-pw') +
        '<p class="login-error" id="dis-err" hidden></p>' +
        '<div class="row-btns"><button type="button" class="btn btn-ghost" id="view-cancel">Cancel</button><button type="submit" class="btn btn-sun">Turn off</button></div></form>';
    } else if (sec.view === 'regen') {
      h += '<form id="regen-form" class="sec-form" novalidate><p class="muted">Your old recovery codes will stop working.</p>' + pwField('rg-pw') +
        '<p class="login-error" id="rg-err" hidden></p>' +
        '<div class="row-btns"><button type="button" class="btn btn-ghost" id="view-cancel">Cancel</button><button type="submit" class="btn btn-dark">Make new codes</button></div></form>';
    } else if (t.enabled) {
      h += '<dl><div class="d-row"><dt>Turned on</dt><dd>' + esc(fullDate(t.enabled_at)) + '</dd></div>' +
        '<div class="d-row"><dt>Recovery codes</dt><dd>' + t.recovery_left + ' of 10 left</dd></div></dl>' +
        '<div class="row-btns"><button type="button" class="btn btn-ghost" id="regen-btn">New recovery codes</button>' +
        '<button type="button" class="link-danger" id="disable-btn">Turn off</button></div>';
    } else if (!t.can_enable) {
      h += '<p class="callout">To turn this on, first add <code>ADMIN_SESSION_SECRET</code> (a random string of at least 16 characters) in Netlify, then redeploy.</p>';
    } else {
      h += '<div class="row-btns"><button type="button" class="btn btn-sun" id="setup-btn">Set up two-step verification</button></div>';
    }
    h += '</section>';

    /* Devices */
    var others = d.sessions.filter(function (s) { return !s.current; }).length;
    h += '<section class="sec-card"><div class="sec-card-head"><div><h3>Signed-in devices</h3>' +
      '<p class="muted">If you do not recognise a device, sign it out and change the password in Netlify.</p></div></div>' +
      '<ul class="devices">' + d.sessions.map(function (s) {
        return '<li><div><strong>' + esc(device(s.user_agent)) + '</strong>' + (s.current ? ' <span class="pill tone-green">This device</span>' : '') +
          '<small class="muted">Signed in ' + esc(when(s.created_at)) + ' · active ' + esc(when(s.last_seen)) + ' · ' + esc(s.ip) + '</small></div>' +
          (s.current ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-revoke="' + s.id + '">Sign out</button>') + '</li>';
      }).join('') + '</ul>' +
      (others ? '<div class="row-btns"><button type="button" class="btn btn-ghost" id="revoke-all">Sign out all other devices</button></div>' : '') +
      '</section>';

    /* Activity */
    h += '<section class="sec-card"><div class="sec-card-head"><div><h3>Recent activity</h3>' +
      '<p class="muted">Sign-ins, failed attempts and changes, kept for 180 days.</p></div></div>' +
      (d.activity.length ? '<ul class="activity">' + d.activity.map(function (a) {
        return '<li class="' + (WARN[a.action] ? 'is-warn' : '') + '"><span class="dot"></span><div><strong>' + esc(ACTIONS[a.action] || a.action) + '</strong>' +
          (a.detail ? ' <span>' + esc(a.detail) + '</span>' : '') +
          '<small class="muted" title="' + esc(fullDate(a.created_at)) + '">' + esc(when(a.created_at)) + ' · ' + esc(device(a.user_agent)) + ' · ' + esc(a.ip) + '</small></div></li>';
      }).join('') + '</ul>' : '<p class="muted">Nothing yet.</p>') +
      '</section>';

    $('#sec-body').innerHTML = h;
    bindSecurity();
  }

  function formError(id, e) {
    var el = $(id);
    if (!el) return toast(e.message, true);
    el.textContent = e.message; el.hidden = false;
  }
  function busy(form, on) { $$('button', form).forEach(function (b) { b.disabled = on; }); }

  function bindSecurity() {
    var on = function (sel, ev, fn) { var el = $(sel); if (el) el.addEventListener(ev, fn); };
    on('#sec-close', 'click', closeSecurity);
    on('#setup-btn', 'click', function () {
      this.disabled = true;
      api('/security/2fa-setup', { method: 'POST', body: {} }).then(function (r) {
        sec.setup = r; renderSecurity(); $('#en-code').focus();
      }).catch(function (e) { toast(e.message, true); renderSecurity(); });
    });
    on('#setup-cancel', 'click', function () { sec.setup = null; renderSecurity(); });
    on('#view-cancel', 'click', function () { sec.view = ''; renderSecurity(); });
    on('#disable-btn', 'click', function () { sec.view = 'disable'; renderSecurity(); var f = $('#dis-code') || $('#dis-pw'); f.focus(); });
    on('#regen-btn', 'click', function () { sec.view = 'regen'; renderSecurity(); $('#rg-pw').focus(); });

    on('#enable-form', 'submit', function (e) {
      e.preventDefault();
      var form = this; busy(form, true); $('#en-err').hidden = true;
      api('/security/2fa-enable', { method: 'POST', body: { code: $('#en-code').value, password: $('#en-pw').value } }).then(function (r) {
        sec.setup = null; sec.codes = r.recovery_codes;
        toast('Two-step verification is on');
        return refreshSecurity();
      }).catch(function (e2) { if (e2.message !== 'signed-out') { busy(form, false); formError('#en-err', e2); } });
    });
    on('#disable-form', 'submit', function (e) {
      e.preventDefault();
      var form = this; busy(form, true); $('#dis-err').hidden = true;
      api('/security/2fa-disable', { method: 'POST', body: { code: ($('#dis-code') || {}).value || '', password: $('#dis-pw').value } }).then(function () {
        sec.view = ''; toast('Two-step verification is off'); return refreshSecurity();
      }).catch(function (e2) { if (e2.message !== 'signed-out') { busy(form, false); formError('#dis-err', e2); } });
    });
    on('#regen-form', 'submit', function (e) {
      e.preventDefault();
      var form = this; busy(form, true); $('#rg-err').hidden = true;
      api('/security/recovery-codes', { method: 'POST', body: { password: $('#rg-pw').value } }).then(function (r) {
        sec.view = ''; sec.codes = r.recovery_codes; return refreshSecurity();
      }).catch(function (e2) { if (e2.message !== 'signed-out') { busy(form, false); formError('#rg-err', e2); } });
    });

    var codesText = function () {
      return 'Trek Uganda Admin: recovery codes (' + location.host + ')\nCreated ' + new Date().toLocaleString() +
        '\nEach code works once.\n\n' + (sec.codes || []).join('\n') + '\n';
    };
    on('#codes-copy', 'click', function () {
      navigator.clipboard.writeText(codesText()).then(function () { toast('Copied'); }, function () { toast('Copy failed. Use Download instead.', true); });
    });
    on('#codes-download', 'click', function () {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([codesText()], { type: 'text/plain' }));
      a.download = 'trek-uganda-admin-recovery-codes.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    });
    on('#codes-done', 'click', function () {
      if (!window.confirm('Have you saved the recovery codes somewhere safe? They will not be shown again.')) return;
      sec.codes = null; renderSecurity();
    });

    $$('[data-revoke]', $('#sec-body')).forEach(function (b) {
      b.addEventListener('click', function () {
        b.disabled = true;
        api('/security/sessions/' + b.dataset.revoke, { method: 'DELETE' }).then(function () { toast('Device signed out'); return refreshSecurity(); })
          .catch(function (e) { if (e.message !== 'signed-out') toast(e.message, true); });
      });
    });
    on('#revoke-all', 'click', function () {
      if (!window.confirm('Sign out every other device? This one stays signed in.')) return;
      api('/security/sessions', { method: 'DELETE' }).then(function (r) {
        toast(r.signed_out + ' device' + (r.signed_out === 1 ? '' : 's') + ' signed out'); return refreshSecurity();
      }).catch(function (e) { if (e.message !== 'signed-out') toast(e.message, true); });
    });
    on('#en-code', 'input', function () { this.value = this.value.replace(/[^\d]/g, '').slice(0, 6); });
  }

  /* ---------- Auto refresh ---------- */
  var poll = null;
  function startPolling() {
    stopPolling();
    poll = setInterval(function () {
      if (document.hidden || state.openId) return;
      loadAll();
    }, 60000);
  }
  function stopPolling() { if (poll) clearInterval(poll); poll = null; }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !$('#app').hidden && !state.openId) loadAll(); });

  /* ---------- Start ---------- */
  api('/session').then(function (s) {
    if (s.authed) showApp();
    else if (s.mfa_pending) showMfa();
    else {
      showLogin();
      if (!s.configured) {
        $('#login-error').textContent = 'The admin password has not been set up yet. Add ADMIN_PASSWORD in the Netlify environment variables.';
        $('#login-error').hidden = false;
      }
    }
  }).catch(function () {
    showLogin();
    $('#login-error').textContent = 'The enquiries service could not be reached. If you opened this file directly, run it through Netlify or `npm run dev`.';
    $('#login-error').hidden = false;
  });
})();
