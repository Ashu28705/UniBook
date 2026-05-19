function toast(msg, type = 'ok') {
  const c = document.getElementById('toastContainer');
  if (!c) return;
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = `${type === 'ok' ? 'Success:' : 'Error:'} ${msg}`;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

const topDateEl = document.getElementById('topDate');
if (topDateEl) {
  topDateEl.textContent = new Date().toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
  });
}

async function loadPendingBadge() {
  const badge = document.getElementById('pendingBadge');
  if (!badge) return;
  try {
    const r = await fetch('/api/stats');
    const d = await r.json();
    if (d.pending > 0) {
      badge.textContent = d.pending;
      badge.style.display = 'block';
    } else {
      badge.style.display = 'none';
    }
  } catch (_) {}
}
loadPendingBadge();

async function api(url, method = 'GET', body = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const r = await fetch(url, opts);
  return r.json();
}

function badgeHtml(status) {
  const map = { Pending: 'pending', Approved: 'approved', Rejected: 'rejected', 'Auto-Rejected': 'auto-rejected' };
  return `<span class="badge badge-${map[status] || 'pending'}">${status}</span>`;
}

function fmtDate(d) {
  if (!d) return '-';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

document.addEventListener('click', e => {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  if (sb.classList.contains('open') && !sb.contains(e.target) && !e.target.closest('.menu-btn')) {
    sb.classList.remove('open');
  }
});

function showAppLoader(title = 'Preparing your workspace', subtitle = 'Loading dashboard components...') {
  const overlay = document.getElementById('appLoaderOverlay');
  if (!overlay) return;
  const titleEl = document.getElementById('loaderTitle');
  const subEl = document.getElementById('loaderSub');
  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = subtitle;
  overlay.classList.add('show');
}

function hideAppLoader() {
  const overlay = document.getElementById('appLoaderOverlay');
  if (!overlay) return;
  overlay.classList.remove('show');
}

function maybeShowPostLoginLoader() {
  const shouldShow = sessionStorage.getItem('show_post_login_loader') === '1';
  const isDashboard = window.location.pathname === '/dashboard';
  if (!shouldShow || !isDashboard) return;
  showAppLoader('Login successful', 'Setting up your dashboard view...');
  setTimeout(() => {
    hideAppLoader();
    sessionStorage.removeItem('show_post_login_loader');
  }, 1700);
}

function buildMiniCalendar(containerId, events = [], opts = {}) {
  const host = document.getElementById(containerId);
  if (!host) return;

  const now = opts.month ? new Date(opts.month + '-01T00:00:00') : new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const todayKey = new Date().toISOString().slice(0, 10);

  const byDate = {};
  events.forEach(ev => {
    if (!byDate[ev.date]) byDate[ev.date] = [];
    byDate[ev.date].push(ev);
  });

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = `<div class="mini-cal-head"><strong>${now.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</strong></div>`;
  html += '<div class="mini-cal-grid mini-cal-weekdays">' + weekdays.map(d => `<div>${d}</div>`).join('') + '</div>';
  html += '<div class="mini-cal-grid">';

  for (let i = 0; i < startDay; i++) html += '<div class="mini-cal-day muted"></div>';

  for (let d = 1; d <= days; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const list = byDate[key] || [];
    const cls = [
      'mini-cal-day',
      key === todayKey ? 'today' : '',
      list.length ? 'has-event' : ''
    ].join(' ').trim();

    const dots = list.slice(0, 3).map(ev => {
      const k = ev.status === 'Approved' ? 'approved' : ev.status === 'Rejected' ? 'rejected' : 'pending';
      return `<span class="dot ${k}" title="${ev.title} (${ev.status})"></span>`;
    }).join('');

    html += `<div class="${cls}"><span class="num">${d}</span><span class="dots">${dots}</span></div>`;
  }

  html += '</div>';
  host.innerHTML = html;
}

maybeShowPostLoginLoader();
