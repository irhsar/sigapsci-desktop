/**
 * SIGAP — Status Dokumen
 * Menampilkan progres nyata sebuah dokumen: Diajukan Operator -> Menunggu Verifikasi ->
 * (bercabang) Perlu Revisi atau Terverifikasi, berdasarkan field `status` dokumen yang
 * sesungguhnya (bukan lagi timeline statis).
 */

function stageState(doc, stageKey) {
  // Mengembalikan 'done' | 'current' | 'upcoming' | 'blocked' untuk tiap tahapan
  const s = doc.status; // pending | progress | verified | revisi
  if (stageKey === 'submit') {
    return s === 'pending' ? 'current' : 'done';
  }
  if (stageKey === 'verify') {
    if (s === 'pending') return 'upcoming';
    if (s === 'progress') return 'current';
    return 'done'; // verified atau revisi berarti sudah melewati tahap ini
  }
  if (stageKey === 'outcome') {
    if (s === 'verified') return 'done';
    if (s === 'revisi') return 'blocked';
    return 'upcoming';
  }
  return 'upcoming';
}

function stageIcon(state) {
  if (state === 'done') return ICON.svg('check', 17);
  if (state === 'current') return ICON.svg('clock', 17);
  if (state === 'blocked') return ICON.svg('x', 17);
  return '';
}
function stageBadge(state) {
  if (state === 'done') return '<span class="badge verified"><i></i>Selesai</span>';
  if (state === 'current') return '<span class="badge progress"><i></i>Sedang Berjalan</span>';
  if (state === 'blocked') return '<span class="badge revisi"><i></i>Perlu Tindakan</span>';
  return '<span class="badge pending"><i></i>Belum Dimulai</span>';
}

function renderVerifikasi() {
  const content = document.getElementById('content');
  const docs = getAllDocs();
  const id = getParam('id');
  const doc = (id && getDocById(id)) || docs[0];

  if (!doc) {
    content.innerHTML = `<div class="empty-state"><i data-icon="documents" data-size="34"></i><div>Belum ada dokumen.</div></div>`;
    ICON.hydrate(content);
    return;
  }

  const submitState = stageState(doc, 'submit');
  const verifyState = stageState(doc, 'verify');
  const outcomeState = stageState(doc, 'outcome');

  const overallLabel = {
    pending: 'Draft — Belum Disubmit',
    progress: 'Menunggu Verifikasi',
    revisi: 'Perlu Revisi',
    verified: 'Selesai Diverifikasi'
  }[doc.status] || doc.status;
  const overallBadgeClass = doc.status === 'revisi' ? 'revisi' : doc.status;

  content.innerHTML = `
    <div class="table-wrap" style="max-width:820px;">
      <div class="tw-head">
        <h4>Pilih Dokumen</h4>
      </div>
      <select class="f-select" id="status-doc-select" style="max-width:420px;">
        ${docs.map(d => `<option value="${d.id}" ${d.id === doc.id ? 'selected' : ''}>${d.certNo} — ${d.vessel}</option>`).join('')}
      </select>
    </div>

    <div class="doc-summary-bar">
      <div class="it"><small>No. Sertifikat</small><b>${doc.certNo}</b></div>
      <div class="it"><small>Vessel</small><b>${doc.vessel}</b></div>
      <div class="it"><small>Buyer Unit</small><b>${doc.buyerUnit}</b></div>
      <div class="it"><small>Diajukan</small><b>${doc.date}</b></div>
      <div class="it"><small>Status Saat Ini</small><span class="badge ${overallBadgeClass}"><i></i>${overallLabel}</span></div>
    </div>

    <div class="table-wrap" style="max-width:820px;">
      <div class="tw-head"><h4>Progres Dokumen</h4></div>
      <div class="timeline">
        <div class="tl-item">
          <div class="tl-dot ${submitState === 'done' ? 'done' : submitState === 'current' ? 'wait' : 'idle'}">${submitState === 'idle' ? '1' : stageIcon(submitState === 'current' ? 'current' : submitState)}</div>
          <div class="tl-card">
            <div class="tl-top">
              <div><b>Diajukan Operator</b><small>${doc.submittedBy || 'Analis / Operator'}</small></div>
              ${stageBadge(submitState)}
            </div>
            ${submitState === 'done' ? `<div class="tl-note">Dokumen diajukan pada ${doc.date}.</div>` : `<div class="tl-note">Dokumen masih berupa draft dan belum dikirim untuk diverifikasi.</div>`}
          </div>
        </div>

        <div class="tl-item">
          <div class="tl-dot ${verifyState === 'done' ? 'done' : verifyState === 'current' ? 'wait' : 'idle'}">${verifyState === 'upcoming' ? '2' : stageIcon(verifyState)}</div>
          <div class="tl-card">
            <div class="tl-top">
              <div><b>Menunggu Verifikasi</b><small>${doc.verifikatorUtama || 'Verifikator Utama'}</small></div>
              ${stageBadge(verifyState)}
            </div>
            ${verifyState === 'current' ? `<div class="tl-note">Dokumen sedang ditinjau oleh verifikator, menunggu keputusan (setujui/revisi).</div>` : ''}
            ${verifyState === 'done' ? `<div class="tl-note">Dokumen telah selesai ditinjau oleh verifikator.</div>` : ''}
            ${verifyState === 'upcoming' ? `<div class="tl-note">Menunggu dokumen diajukan terlebih dahulu.</div>` : ''}
          </div>
        </div>

        <div class="tl-item">
          <div class="tl-dot ${outcomeState === 'done' ? 'done' : outcomeState === 'blocked' ? 'wait' : 'idle'}" style="${outcomeState === 'blocked' ? 'background:var(--red);' : ''}">${outcomeState === 'upcoming' ? '3' : stageIcon(outcomeState === 'blocked' ? 'blocked' : outcomeState)}</div>
          <div class="tl-card">
            <div class="tl-top">
              <div><b>${outcomeState === 'blocked' ? 'Perlu Revisi' : 'Terverifikasi'}</b><small>Hasil akhir verifikasi</small></div>
              ${stageBadge(outcomeState)}
            </div>
            ${outcomeState === 'blocked' ? `
              <div class="tl-note" style="background:#FDEBEB;color:#A6321E;">
                <b>${doc.rejectedBy || 'Verifikator'}</b> meminta revisi: ${doc.revisionNote || '(tidak ada catatan)'}
                ${doc.rejectedAt ? ' &middot; ' + doc.rejectedAt : ''}
              </div>` : ''}
            ${outcomeState === 'done' ? `<div class="tl-note">Disetujui oleh ${doc.verifikatorUtama || 'verifikator'}. Dokumen siap diteruskan ke tahap Kirim Dokumen Final.</div>` : ''}
            ${outcomeState === 'upcoming' ? `<div class="tl-note">Menunggu hasil keputusan verifikator.</div>` : ''}
          </div>
        </div>
      </div>
    </div>

    <div style="display:flex;gap:10px;max-width:820px;flex-wrap:wrap;">
      <a class="btn-outline" href="detail.html?id=${doc.id}"><i data-icon="eye" data-size="14"></i>Lihat Hasil Dokumen</a>
      <a class="btn-outline" href="edit.html?id=${doc.id}"><i data-icon="edit" data-size="14"></i>Edit Dokumen</a>
    </div>
  `;
  ICON.hydrate(content);

  document.getElementById('status-doc-select').addEventListener('change', (e) => {
    window.location.href = `verifikasi.html?id=${e.target.value}`;
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  try { await ensureDocsLoaded(); } catch (err) { showToast(err.message, 'x'); }
  renderVerifikasi();
});
