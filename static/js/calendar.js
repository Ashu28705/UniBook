// ═══ CALENDAR WIDGET ═══
function createCalendar(containerId, events=[]) {
  const el = document.getElementById(containerId);
  if (!el) return;
  let cur = new Date(), selDate = null;
  
  function render() {
    const y = cur.getFullYear(), m = cur.getMonth();
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m+1, 0).getDate();
    const mName = cur.toLocaleString('en',{month:'long',year:'numeric'});
    const today = new Date(); today.setHours(0,0,0,0);
    
    let html = `<div class="cal-header">
      <button class="cal-nav" onclick="calNav('${containerId}',-1)">‹</button>
      <span class="cal-title">${mName}</span>
      <button class="cal-nav" onclick="calNav('${containerId}',1)">›</button>
    </div><div class="cal-grid">`;
    
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d => {
      html += `<div class="cal-day-name">${d}</div>`;
    });
    
    for (let i=0; i<first; i++) html += `<div class="cal-day empty"></div>`;
    
    for (let d=1; d<=days; d++) {
      const ds = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayEvents = events.filter(e => e.date === ds);
      const isToday = (new Date(y,m,d).getTime() === today.getTime());
      const isSel = (selDate === ds);
      let cls = 'cal-day';
      if (isToday) cls += ' today';
      if (dayEvents.length) cls += ' has-events';
      if (isSel) cls += ' selected';
      
      let dots = '';
      if (dayEvents.length) {
        dots = '<div class="cal-dots">';
        dayEvents.slice(0,3).forEach(e => {
          const sc = e.status.toLowerCase().replace(' ','-');
          dots += `<div class="cal-dot ${sc}"></div>`;
        });
        dots += '</div>';
      }
      html += `<div class="${cls}" onclick="calSelect('${containerId}','${ds}')">${d}${dots}</div>`;
    }
    html += '</div>';
    
    // Events for selected date
    if (selDate) {
      const de = events.filter(e => e.date === selDate);
      if (de.length) {
        html += '<div class="cal-events">';
        de.forEach(e => {
          const sc = e.status.toLowerCase().replace(' ','-');
          const clr = {pending:'var(--pending)',approved:'var(--approved)',rejected:'var(--rejected)','auto-rejected':'var(--rejected)'}[sc]||'var(--muted)';
          html += `<div class="cal-event">
            <div class="cal-event-dot" style="background:${clr}"></div>
            <div class="cal-event-info">
              <div class="cal-event-title">${e.title}</div>
              <div class="cal-event-time">${e.time_start}–${e.time_end} · ${e.department||''} · ${e.status}</div>
            </div>
          </div>`;
        });
        html += '</div>';
      }
    }
    el.innerHTML = html;
  }
  
  el._calState = {cur, events, selDate, render};
  render();
}

function calNav(id, dir) {
  const el = document.getElementById(id);
  const s = el._calState;
  s.cur.setMonth(s.cur.getMonth() + dir);
  s.render();
}

function calSelect(id, ds) {
  const el = document.getElementById(id);
  const s = el._calState;
  s.selDate = (s.selDate === ds) ? null : ds;
  s.render();
}

async function initCalendar(containerId) {
  try {
    const events = await api('/api/calendar');
    createCalendar(containerId, events);
  } catch(e) {
    console.error('Calendar load failed', e);
  }
}

// ═══ PARTICLES ═══
function createParticles(container) {
  const el = typeof container === 'string' ? document.querySelector(container) : container;
  if (!el) return;
  const colors = ['rgba(232,160,32,.4)','rgba(14,184,154,.3)','rgba(255,255,255,.15)','rgba(245,192,80,.3)'];
  for (let i=0; i<25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `left:${Math.random()*100}%;bottom:${-10-Math.random()*20}%;width:${4+Math.random()*8}px;height:${4+Math.random()*8}px;background:${colors[i%colors.length]};animation-duration:${6+Math.random()*10}s;animation-delay:${Math.random()*6}s;`;
    el.appendChild(p);
  }
}

// ═══ BUTTON RIPPLE ═══
document.addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const r = document.createElement('span');
  r.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const sz = Math.max(rect.width, rect.height);
  r.style.cssText = `width:${sz}px;height:${sz}px;left:${e.clientX-rect.left-sz/2}px;top:${e.clientY-rect.top-sz/2}px;`;
  btn.appendChild(r);
  setTimeout(() => r.remove(), 600);
});

// ═══ LOADING SCREEN ═══
function showLoadingScreen(msg='Preparing your dashboard...') {
  const ov = document.createElement('div');
  ov.className = 'loading-overlay';
  ov.id = 'loadingOverlay';
  ov.innerHTML = `
    <div class="loader-ring"></div>
    <div class="loader-text">${msg}</div>
    <div class="loader-bar"><div class="loader-bar-fill"></div></div>
    <div class="loader-dots"><div class="loader-dot"></div><div class="loader-dot"></div><div class="loader-dot"></div></div>`;
  document.body.appendChild(ov);
  setTimeout(() => { ov.classList.add('hide'); setTimeout(() => ov.remove(), 500); }, 2200);
}
