function renderEdit() {
  const id = getParam('id');
  const doc = (id && getDocById(id)) || getAllDocs()[0];
  const content = document.getElementById('content');

  if (!doc) {
    content.innerHTML = `<div class="empty-state"><i data-icon="documents" data-size="34"></i><div>Dokumen tidak ditemukan.</div></div>`;
    ICON.hydrate(content);
    return;
  }

  document.getElementById('doc-title').textContent = `Edit — ${doc.certNo}`;
  document.getElementById('back-link').href = `detail.html?id=${doc.id}`;

  content.innerHTML = `
    <div class="table-wrap" style="max-width:760px;">
      <div class="tw-head"><h4>Ubah Informasi Dokumen</h4>
        <span class="badge ${doc.status}"><i></i>${statusLabel(doc.status)}</span>
      </div>
      <form id="edit-form">
        <div class="f-field"><label class="f-label">Nomor Sertifikat</label>
          <input class="f-input" value="${doc.certNo}" disabled></div>

        <div class="f-field"><label class="f-label">Vessel</label>
          <input class="f-input" name="vessel" value="${doc.vessel}"></div>

        <div class="f-field"><label class="f-label">Buyer Unit</label>
          <input class="f-input" name="buyerUnit" value="${doc.buyerUnit}"></div>

        <div class="f-field"><label class="f-label">Buyer</label>
          <input class="f-input" name="buyer" value="${doc.buyer}"></div>

        <div class="f-field"><label class="f-label">Supplier</label>
          <input class="f-input" name="supplier" value="${doc.supplier}"></div>

        <div class="f-field"><label class="f-label">Voyage</label>
          <input class="f-input" name="voyage" value="${doc.voyage}"></div>

        <div class="f-field"><label class="f-label">Port of Loading</label>
          <input class="f-input" name="portLoading" value="${doc.portLoading}"></div>

        <div class="f-field"><label class="f-label">Port of Discharge</label>
          <input class="f-input" name="portDischarge" value="${doc.portDischarge}"></div>

        <div class="f-field"><label class="f-label">Status Dokumen</label>
          <select class="f-select" name="status">
            <option value="pending" ${doc.status === 'pending' ? 'selected' : ''}>Draft</option>
            <option value="progress" ${doc.status === 'progress' ? 'selected' : ''}>Menunggu Verifikasi</option>
            <option value="verified" ${doc.status === 'verified' ? 'selected' : ''}>Terverifikasi</option>
          </select>
        </div>

        <div style="display:flex;gap:10px;margin-top:20px;">
          <button type="submit" class="btn-fill"><i data-icon="save" data-size="14"></i>Simpan Perubahan</button>
          <a class="btn-outline" href="detail.html?id=${doc.id}"><i data-icon="x" data-size="14"></i>Batal</a>
        </div>
      </form>
    </div>
  `;
  ICON.hydrate(content);

  document.getElementById('edit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const patch = Object.fromEntries(fd.entries());
    const submitBtn = e.target.querySelector('button[type=submit]');
    submitBtn.disabled = true;
    try {
      await saveOverride(doc.id, patch);
      showToast('Perubahan dokumen berhasil disimpan', 'check-circle');
      setTimeout(() => { window.location.href = `detail.html?id=${doc.id}`; }, 900);
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan perubahan', 'x');
      submitBtn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  try { await ensureDocsLoaded(); } catch (err) { showToast(err.message, 'x'); }
  renderEdit();
});
