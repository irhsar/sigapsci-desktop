function dotIcon(state) {
  if (state === 'done') return ICON.svg('check', 17);
  if (state === 'wait') return ICON.svg('clock', 17);
  return '';
}

function renderVerifikasi() {
  const id = getParam('id');
  const doc = (id && getDocById(id)) || getAllDocs()[0];
  const content = document.getElementById('content');
  if (!doc) {
    content.innerHTML = `<div class="empty-state"><i data-icon="documents" data-size="34"></i><div>Dokumen tidak ditemukan.</div></div>`;
    ICON.hydrate(content);
    return;
  }

  const currentStep = doc.approval.find(a => a.state === 'wait');
  const currentLabel = currentStep ? `Menunggu ${currentStep.name}` : (doc.approval.every(a => a.state === 'done') ? 'Selesai — Diteruskan ke Klien' : 'Belum Dimulai');
  const currentBadgeClass = currentStep ? 'progress' : (doc.approval.every(a => a.state === 'done') ? 'verified' : 'pending');

  content.innerHTML = `
    <div class="doc-summary-bar">
      <div class="it"><small>No. Sertifikat</small><b>${doc.certNo}</b></div>
      <div class="it"><small>Vessel</small><b>${doc.vessel}</b></div>
      <div class="it"><small>Buyer Unit</small><b>${doc.buyerUnit}</b></div>
      <div class="it"><small>Diajukan</small><b>${doc.date}</b></div>
      <div class="it"><small>Status Saat Ini</small><span class="badge ${currentBadgeClass}"><i></i>${currentLabel}</span></div>
    </div>
    <div class="table-wrap" style="max-width:820px;">
      <div class="tw-head"><h4>Tahapan Persetujuan</h4></div>
      <div class="timeline">
        ${doc.approval.map((a, i) => `
          <div class="tl-item">
            <div class="tl-dot ${a.state}">${a.state === 'idle' ? (i + 1) : dotIcon(a.state)}</div>
            <div class="tl-card">
              <div class="tl-top">
                <div><b>${a.name}</b><small>${a.role}</small></div>
                <span class="badge ${a.state === 'done' ? 'verified' : a.state === 'wait' ? 'progress' : 'pending'}"><i></i>${a.state === 'done' ? 'Disetujui' : a.state === 'wait' ? 'Sedang Diperiksa' : 'Belum Dikirim'}</span>
              </div>
              ${a.note ? `<div class="tl-note">${a.note}${a.time ? ' &middot; ' + a.time : ''}</div>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
    <div style="display:flex;gap:10px;max-width:820px;">
      <a class="btn-outline" href="detail.html?id=${doc.id}"><i data-icon="eye" data-size="14"></i>Lihat Hasil Dokumen</a>
      <a class="btn-outline" href="edit.html?id=${doc.id}"><i data-icon="edit" data-size="14"></i>Edit Dokumen</a>
    </div>
  `;
  ICON.hydrate(content);
}

document.addEventListener('DOMContentLoaded', async () => {
  try { await ensureDocsLoaded(); } catch (err) { showToast(err.message, 'x'); }
  renderVerifikasi();
});
