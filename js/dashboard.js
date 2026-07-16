function statusBadge(status) {
  return `<span class="badge ${status}"><i></i>${statusLabel(status)}</span>`;
}

let currentDashFilter = null;

function renderDocRows(filter) {
  currentDashFilter = filter;
  const tbody = document.getElementById('doc-tbody');
  if (!tbody) return;
  const session = getSession();
  const username = (session && session.username) || '';
  const docs = getAllDocs().filter(d => !filter || filter === 'Semua' ||
    (filter === 'Menunggu Verifikasi' && d.status === 'progress') ||
    (filter === 'Terverifikasi' && d.status === 'verified') ||
    (filter === 'Draft' && d.status === 'pending'));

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
      <td>${statusBadge(d.status)}</td>
      <td>
        <div class="icon-actions">
          <a class="icon-btn" title="Lihat hasil dokumen" href="detail.html?id=${d.id}"><i data-icon="eye"></i></a>
          <a class="icon-btn" title="Edit dokumen" href="edit.html?id=${d.id}"><i data-icon="edit"></i></a>
          ${d.submittedBy === username ? `<button class="icon-btn danger" title="Hapus dokumen" data-delete-id="${d.id}" data-delete-cert="${d.certNo}"><i data-icon="x"></i></button>` : ''}
          <a class="btn-outline" href="verifikasi.html?id=${d.id}"><i data-icon="check-circle" data-size="13"></i>Validasi</a>
          <a class="btn-fill" href="proses.html?id=${d.id}"><i data-icon="send" data-size="13"></i>Submit</a>
        </div>
      </td>
    </tr>
  `).join('');
  ICON.hydrate(tbody);

  tbody.querySelectorAll('[data-delete-id]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-delete-id');
      const cert = btn.getAttribute('data-delete-cert');
      const ok = window.confirm(`Yakin ingin menghapus dokumen ${cert}?\n\nTindakan ini tidak dapat dibatalkan.`);
      if (!ok) return;
      btn.disabled = true;
      try {
        await deleteDocument(id);
        showToast(`Dokumen ${cert} berhasil dihapus`, 'check-circle');
        renderDocRows(currentDashFilter);
      } catch (err) {
        showToast(err.message || 'Gagal menghapus dokumen', 'x');
        btn.disabled = false;
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const tbody = document.getElementById('doc-tbody');
  try {
    await ensureDocsLoaded();
  } catch (err) {
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i data-icon="x" data-size="34"></i><div>Gagal memuat data: ${err.message}</div></div></td></tr>`;
      ICON.hydrate(tbody);
    }
    return;
  }

  renderDocRows('Semua');
  initChipFilter(document.getElementById('doc-filters'), (label) => renderDocRows(label));
  renderMonthlyDocChart(document.getElementById('monthlyChart'), MONTHLY_DOC_COUNT);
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
});
