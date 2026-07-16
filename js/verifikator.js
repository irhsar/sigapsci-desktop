function vfStatusBadge(status) {
  return `<span class="badge ${status}"><i></i>${statusLabel(status)}</span>`;
}

function vfRenderStats() {
  const docs = getAllDocs();
  document.getElementById('stat-total').textContent = docs.length;
  document.getElementById('stat-progress').textContent = docs.filter(d => d.status === 'progress').length;
  document.getElementById('stat-verified').textContent = docs.filter(d => d.status === 'verified').length;
  document.getElementById('stat-revisi').textContent = docs.filter(d => d.status === 'revisi').length;
}

function vfRenderRows(filter) {
  const tbody = document.getElementById('doc-tbody');
  if (!tbody) return;
  const filterMap = { 'Menunggu Verifikasi': 'progress', 'Terverifikasi': 'verified', 'Draft': 'pending', 'Perlu Revisi': 'revisi' };
  const wantStatus = filterMap[filter];
  const docs = getAllDocs().filter(d => !wantStatus || d.status === wantStatus);

  if (docs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i data-icon="documents" data-size="34"></i><div>Tidak ada dokumen pada kategori ini.</div></div></td></tr>`;
    ICON.hydrate(tbody);
    return;
  }

  tbody.innerHTML = docs.map(d => `
    <tr>
      <td class="doc-no"><b>${d.certNo}</b><span>${d.orderNo}</span></td>
      <td>${d.vessel}</td>
      <td>${d.buyerUnit}</td>
      <td>${d.date}</td>
      <td>${vfStatusBadge(d.status)}</td>
      <td>
        <div class="icon-actions">
          ${d.status === 'progress'
            ? `<a class="btn-fill" href="verifikator-detail.html?id=${d.id}"><i data-icon="check-circle" data-size="13"></i>Tinjau</a>`
            : `<a class="btn-outline" href="verifikator-detail.html?id=${d.id}"><i data-icon="eye" data-size="13"></i>Lihat</a>`}
        </div>
      </td>
    </tr>
  `).join('');
  ICON.hydrate(tbody);
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await ensureDocsLoaded();
  } catch (err) {
    showToast(err.message || 'Gagal memuat data dari server', 'x');
    const tbody = document.getElementById('doc-tbody');
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i data-icon="x" data-size="34"></i><div>Gagal memuat data: ${err.message}</div></div></td></tr>`;
      ICON.hydrate(tbody);
    }
    return;
  }

  if (document.getElementById('doc-tbody')) {
    vfRenderStats();
    vfRenderRows(null);
    initChipFilter(document.getElementById('doc-filters'), (label) => vfRenderRows(label === 'Semua' ? null : label));
    if (typeof initNotificationBell === 'function') initNotificationBell();

    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('#doc-tbody tr').forEach(tr => {
          tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
      });
    }
  }

  if (document.getElementById('content')) {
    renderVerifikatorDetail();
  }
});

/* ===== Halaman Tinjau Dokumen (approve / reject) ===== */
function renderVerifikatorDetail() {
  const id = getParam('id');
  const doc = (id && getDocById(id)) || getAllDocs()[0];
  const content = document.getElementById('content');

  if (!doc) {
    content.innerHTML = `<div class="empty-state"><i data-icon="documents" data-size="34"></i><div>Dokumen tidak ditemukan.</div></div>`;
    ICON.hydrate(content);
    return;
  }

  document.getElementById('doc-title').textContent = doc.certNo;
  document.getElementById('doc-status-badge').innerHTML = `<span class="badge ${doc.status}"><i></i>${statusLabel(doc.status)}</span>`;

  const surveyRows = doc.draughtSurvey.map(r => `<tr><td>${r.row}</td><td>${r.initial}</td><td>${r.final}</td></tr>`).join('');
  const coaRows = doc.coaAnalysis.map(r => `<tr><td>${r.basis}</td><td>${r.tm}</td><td>${r.ash}</td><td>${r.vm}</td><td>${r.fc}</td><td>${r.ts}</td><td>${r.gcv}</td></tr>`).join('');

  const revisiBanner = doc.status === 'revisi' ? `
    <div class="table-wrap" style="border-color:rgba(239,68,68,.35);background:#FDEBEB;">
      <div class="tw-head"><h4 style="color:#A6321E;">Sudah Diminta Revisi</h4></div>
      <p style="font-size:13px;color:#8a2f2a;line-height:1.7;margin:0 0 6px;">${doc.revisionNote || ''}</p>
      <div style="font-family:var(--f-mono);font-size:11px;color:#a34a41;">${doc.rejectedBy ? 'Oleh ' + doc.rejectedBy + ' &middot; ' : ''}${doc.rejectedAt || ''}</div>
    </div>` : '';

  content.innerHTML = `
    ${revisiBanner}
    <div class="table-wrap">
      <div class="tw-head"><h4>Informasi Umum</h4></div>
      <div class="detail-grid">
        <div class="di"><small>Nomor Order</small><b>${doc.orderNo}</b></div>
        <div class="di"><small>Nomor Sertifikat</small><b>${doc.certNo}</b></div>
        <div class="di"><small>Tanggal Sertifikat</small><b>${doc.date}</b></div>
        <div class="di"><small>Commodity</small><b>${doc.commodity}</b></div>
        <div class="di"><small>Buyer</small><b>${doc.buyer}</b></div>
        <div class="di"><small>Buyer Unit</small><b>${doc.buyerUnit}</b></div>
        <div class="di"><small>Supplier</small><b>${doc.supplier}</b></div>
        <div class="di"><small>Vessel</small><b>${doc.vessel}</b></div>
        <div class="di"><small>Voyage</small><b>${doc.voyage}</b></div>
        <div class="di"><small>Port of Loading</small><b>${doc.portLoading}</b></div>
        <div class="di"><small>Port of Discharge</small><b>${doc.portDischarge}</b></div>
        <div class="di"><small>Draught Awal / Akhir</small><b>${doc.draughtStart} &rarr; ${doc.draughtEnd}</b></div>
      </div>
    </div>

    <div class="table-wrap">
      <div class="tw-head"><h4>Draught Survey Report Data</h4></div>
      <div class="table-scroll">
        <table class="data-table">
          <tr><th>Rows</th><th>Initial</th><th>Final</th></tr>
          ${surveyRows}
        </table>
      </div>
    </div>

    <div class="table-wrap">
      <div class="tw-head"><h4>Certificate of Analysis — Parameters Analysis Results</h4></div>
      <div class="table-scroll">
        <table class="data-table">
          <tr><th>Basis</th><th>TM/IM</th><th>ASH</th><th>VM</th><th>FC</th><th>TS</th><th>GCV</th></tr>
          ${coaRows}
        </table>
      </div>
    </div>

    ${doc.status === 'progress' ? `
      <div class="table-wrap">
        <div class="tw-head"><h4>Keputusan Verifikasi</h4></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-fill" id="vf-approve" style="background:var(--green);"><i data-icon="check" data-size="14"></i>Setujui Dokumen</button>
          <button class="btn-outline" id="vf-reject-toggle" style="border-color:var(--red);color:var(--red);"><i data-icon="x" data-size="14"></i>Minta Revisi</button>
        </div>
        <div id="vf-reject-box" style="display:none;background:#FDEBEB;border:1px solid rgba(239,68,68,.35);border-radius:12px;padding:16px;margin-top:14px;">
          <label class="f-label" style="color:#A6321E;">Alasan Revisi (wajib diisi)</label>
          <textarea class="f-input" id="vf-reject-reason" rows="3" placeholder="Jelaskan bagian mana yang perlu diperbaiki..." style="margin-top:8px;"></textarea>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button class="btn-outline" id="vf-reject-cancel">Batal</button>
            <button class="btn-fill" id="vf-reject-confirm" style="background:var(--red);">Kirim Penolakan</button>
          </div>
        </div>
      </div>
    ` : ''}
  `;
  ICON.hydrate(content);

  const approveBtn = document.getElementById('vf-approve');
  if (approveBtn) {
    approveBtn.addEventListener('click', async () => {
      approveBtn.disabled = true;
      try {
        await saveOverride(doc.id, { status: 'verified' });
        showToast(`${doc.certNo} disetujui`, 'check-circle');
        setTimeout(() => { window.location.href = 'verifikator-dashboard.html'; }, 800);
      } catch (err) {
        showToast(err.message || 'Gagal menyimpan persetujuan', 'x');
        approveBtn.disabled = false;
      }
    });
  }
  const toggleBtn = document.getElementById('vf-reject-toggle');
  const rejectBox = document.getElementById('vf-reject-box');
  if (toggleBtn) toggleBtn.addEventListener('click', () => { rejectBox.style.display = 'block'; });
  const cancelBtn = document.getElementById('vf-reject-cancel');
  if (cancelBtn) cancelBtn.addEventListener('click', () => { rejectBox.style.display = 'none'; });
  const confirmBtn = document.getElementById('vf-reject-confirm');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', async () => {
      const reason = document.getElementById('vf-reject-reason').value.trim();
      if (!reason) { showToast('Alasan revisi wajib diisi', 'x'); return; }
      const session = getSession();
      const verifier = (session && (session.name || session.username)) || 'Verifikator';
      confirmBtn.disabled = true;
      try {
        await saveOverride(doc.id, {
          status: 'revisi',
          revisionNote: reason,
          rejectedBy: verifier,
          rejectedAt: new Date().toLocaleString('id-ID')
        });
        showToast(`${doc.certNo} dikembalikan untuk revisi`, 'x');
        setTimeout(() => { window.location.href = 'verifikator-dashboard.html'; }, 800);
      } catch (err) {
        showToast(err.message || 'Gagal mengirim penolakan', 'x');
        confirmBtn.disabled = false;
      }
    });
  }
}
