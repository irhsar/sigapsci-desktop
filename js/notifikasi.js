/**
 * SIGAP — Notifikasi
 * Dihitung langsung dari status dokumen yang sedang dimuat (bukan log tersimpan terpisah),
 * sehingga selalu mencerminkan kondisi terbaru begitu dokumen selesai dimuat dari API.
 */

function computeNotifications() {
  const session = getSession();
  const role = (session && session.role) || 'operator';
  const username = (session && session.username) || '';
  const docs = getAllDocs();
  const items = [];

  if (role === 'verifikator') {
    docs.filter(d => d.status === 'progress').forEach(d => {
      items.push({
        kind: 'warning', icon: 'check-circle', docId: d.id,
        text: `Dokumen <b>${d.certNo}</b> perlu diverifikasi (diajukan oleh ${d.submittedBy || 'operator'}).`,
        link: `verifikator-detail.html?id=${d.id}`
      });
    });
  } else {
    docs.filter(d => d.submittedBy === username).forEach(d => {
      if (d.status === 'progress') {
        items.push({
          kind: 'info', icon: 'send', docId: d.id,
          text: `Dokumen <b>${d.certNo}</b> telah dikirim, menunggu verifikasi.`,
          link: `verifikasi.html?id=${d.id}`
        });
      } else if (d.status === 'revisi') {
        items.push({
          kind: 'warning', icon: 'x', docId: d.id,
          text: `Dokumen <b>${d.certNo}</b> perlu direvisi: ${d.revisionNote || 'lihat catatan verifikator'}.`,
          link: `edit.html?id=${d.id}`
        });
      } else if (d.status === 'verified') {
        items.push({
          kind: 'success', icon: 'check', docId: d.id,
          text: `Dokumen <b>${d.certNo}</b> telah diverifikasi oleh ${d.verifikatorUtama || 'verifikator'}.`,
          link: `detail.html?id=${d.id}`
        });
      }
    });
  }
  return items;
}

function renderNotifPanel(panelEl, items) {
  if (items.length === 0) {
    panelEl.innerHTML = `<div class="notif-panel-head">Notifikasi</div><div class="notif-empty">Tidak ada notifikasi baru.</div>`;
    return;
  }
  panelEl.innerHTML = `
    <div class="notif-panel-head">Notifikasi (${items.length})</div>
    ${items.map(it => `
      <a class="notif-item ${it.kind}" href="${it.link}">
        <div class="ic"><i data-icon="${it.icon}" data-size="15"></i></div>
        <div class="txt">${it.text}</div>
      </a>
    `).join('')}
  `;
  ICON.hydrate(panelEl);
}

/** Pasang perilaku dropdown notifikasi pada tombol bell di halaman ini (jika ada). */
function initNotificationBell() {
  const bell = document.querySelector('.bell');
  if (!bell) return;

  const wrap = document.createElement('div');
  wrap.className = 'bell-wrap';
  bell.parentNode.insertBefore(wrap, bell);
  wrap.appendChild(bell);

  const badge = document.createElement('span');
  badge.className = 'notif-badge-dot';
  badge.style.display = 'none';
  wrap.appendChild(badge);

  const panel = document.createElement('div');
  panel.className = 'notif-panel';
  wrap.appendChild(panel);

  function refresh() {
    const items = computeNotifications();
    if (items.length > 0) {
      badge.textContent = items.length > 9 ? '9+' : String(items.length);
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
    renderNotifPanel(panel, items);
  }

  bell.addEventListener('click', (e) => {
    e.stopPropagation();
    refresh();
    panel.classList.toggle('show');
  });
  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) panel.classList.remove('show');
  });

  refresh();
}
