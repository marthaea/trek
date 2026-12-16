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
    document.title = 'Sign in | Trek Uganda Admin';
    setTimeout(function () { $('#login-password').focus(); }, 50);
    stopPolling();
  }
  function showApp() {
    $('#login').hidden = true;
    $('#app').hidden = false;
    loadAll();
    startPolling();
  }

  $('#login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var pw = $('#login-password').value;
    var err = $('#login-error'), btn = $('#login-btn');
    err.hidden = true;
    if (!pw) { err.textContent = 'Please enter the password.'; err.hidden = false; return; }
    btn.disabled = true; btn.textContent = 'Signing in…';
    api('/session', { method: 'POST', body: { password: pw } }).then(function () {
      $('#login-password').value = '';
      showApp();
    }).catch(function (e2) {
      err.textContent = e2.message; err.hidden = false;
    }).then(function () { btn.disabled = false; btn.textContent = 'Sign in'; });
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
  $('#scrim').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.openId) closeDrawer(); });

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
