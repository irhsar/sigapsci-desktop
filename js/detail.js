function renderDetail() {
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

  content.innerHTML = `
    <div class="table-wrap">
      <div class="tw-head"><h4>Informasi Umum</h4>
        <a class="btn-outline" href="edit.html?id=${doc.id}"><i data-icon="edit" data-size="14"></i>Edit Dokumen</a>
      </div>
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
          <tr class="more-row"><td colspan="3">Ringkasan parameter utama &mdash; parameter lengkap (LCF, TPC/TPI, Densitas, Ballast Water, Fuel Oil, Diesel Oil, Lub Oil, dst.) tersimpan pada berkas sertifikat resmi.</td></tr>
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
  `;
  ICON.hydrate(content);
}

document.addEventListener('DOMContentLoaded', async () => {
  try { await ensureDocsLoaded(); } catch (err) { showToast(err.message, 'x'); }
  renderDetail();
});
