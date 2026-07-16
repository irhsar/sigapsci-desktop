/**
 * SIGAP — Konfigurasi Form & Formula
 * Menyimpan definisi kolom input & formula yang dipakai formulir Certificate of Weight (COW)
 * dan Certificate of Analysis (COA) pada aplikasi SIGAP Mobile (tampilan Analis/Operator).
 * Tersimpan di server (sigapsci-api → Upstash Redis) lewat fetchFormConfig()/saveFormConfigApi()
 * dari js/data.js, sehingga langsung terbaca oleh SIGAP Mobile tanpa perlu build ulang.
 */

const DEFAULT_FORM_CONFIG = {
  draught: [
    { label: "Forward Port", key: "fwdport", formula: "manual", unit: "m" },
    { label: "Forward Starboard", key: "fwdstar", formula: "manual", unit: "m" },
    { label: "Mean, Forward", key: "meanfwd", formula: "rata2", unit: "m" },
    { label: "After Port", key: "afterport", formula: "manual", unit: "m" },
    { label: "Midship Port", key: "midport", formula: "manual", unit: "m" },
    { label: "Mean Midship", key: "meanmid", formula: "rata2", unit: "m" },
    { label: "Mean of Mean Draught", key: "meanmean", formula: "rata2", unit: "m" },
    { label: "Trim Correction 1st", key: "trim", formula: "manual", unit: "m" },
    { label: "Displacement", key: "disp", formula: "tabel_hidrostatik", unit: "T" }
  ],
  coa: [
    { label: "Total Moisture (TM/IM)", key: "tm", unit: "%", basis: "keduanya" },
    { label: "Ash Content (ASH)", key: "ash", unit: "%", basis: "keduanya" },
    { label: "Volatile Matter (VM)", key: "vm", unit: "%", basis: "keduanya" },
    { label: "Fixed Carbon (FC)", key: "fc", unit: "%", basis: "selisih_100" },
    { label: "Total Sulphur (TS)", key: "ts", unit: "%", basis: "keduanya" },
    { label: "Gross Calorific Value (GCV)", key: "gcv", unit: "kcal", basis: "keduanya" }
  ]
};

const FORMULA_OPTIONS = [
  ["manual", "Input Manual"],
  ["rata2", "Rata-rata Otomatis"],
  ["selisih", "Selisih Otomatis"],
  ["tabel_hidrostatik", "Tabel Hidrostatik Kapal"]
];
const BASIS_OPTIONS = [
  ["keduanya", "As Received & Air Dried"],
  ["ar_saja", "As Received saja"],
  ["ad_saja", "Air Dried saja"],
  ["selisih_100", "Dihitung dari 100% − (TM+ASH+VM)"]
];

function draughtRowHTML(row, idx) {
  return `
    <tr data-idx="${idx}">
      <td><input class="f-input cfg-label" value="${row.label}" style="font-size:12.5px;padding:8px 10px;"></td>
      <td><input class="f-input cfg-key" value="${row.key}" style="font-family:var(--f-mono);font-size:11.5px;padding:8px 10px;"></td>
      <td><select class="f-select cfg-formula" style="font-size:12.5px;padding:8px 10px;">
        ${FORMULA_OPTIONS.map(([v, l]) => `<option value="${v}" ${row.formula === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select></td>
      <td><input class="f-input cfg-unit" value="${row.unit}" style="font-size:12.5px;padding:8px 10px;"></td>
      <td><button class="icon-btn danger cfg-remove" title="Hapus baris"><i data-icon="x" data-size="14"></i></button></td>
    </tr>`;
}

function coaRowHTML(row, idx) {
  return `
    <tr data-idx="${idx}">
      <td><input class="f-input cfg-label" value="${row.label}" style="font-size:12.5px;padding:8px 10px;"></td>
      <td><input class="f-input cfg-key" value="${row.key}" style="font-family:var(--f-mono);font-size:11.5px;padding:8px 10px;"></td>
      <td><input class="f-input cfg-unit" value="${row.unit}" style="font-size:12.5px;padding:8px 10px;"></td>
      <td><select class="f-select cfg-basis" style="font-size:12.5px;padding:8px 10px;">
        ${BASIS_OPTIONS.map(([v, l]) => `<option value="${v}" ${row.basis === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select></td>
      <td><button class="icon-btn danger cfg-remove" title="Hapus baris"><i data-icon="x" data-size="14"></i></button></td>
    </tr>`;
}

function renderConfigTables(cfg) {
  const dTbody = document.getElementById('draught-config-tbody');
  const cTbody = document.getElementById('coa-config-tbody');
  dTbody.innerHTML = cfg.draught.map(draughtRowHTML).join('');
  cTbody.innerHTML = cfg.coa.map(coaRowHTML).join('');
  ICON.hydrate(dTbody);
  ICON.hydrate(cTbody);

  dTbody.querySelectorAll('.cfg-remove').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('tr').remove());
  });
  cTbody.querySelectorAll('.cfg-remove').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('tr').remove());
  });
}

function collectConfigFromTable() {
  const draught = Array.from(document.querySelectorAll('#draught-config-tbody tr')).map(tr => ({
    label: tr.querySelector('.cfg-label').value,
    key: tr.querySelector('.cfg-key').value,
    formula: tr.querySelector('.cfg-formula').value,
    unit: tr.querySelector('.cfg-unit').value
  }));
  const coa = Array.from(document.querySelectorAll('#coa-config-tbody tr')).map(tr => ({
    label: tr.querySelector('.cfg-label').value,
    key: tr.querySelector('.cfg-key').value,
    unit: tr.querySelector('.cfg-unit').value,
    basis: tr.querySelector('.cfg-basis').value
  }));
  return { draught, coa };
}

document.addEventListener('DOMContentLoaded', async () => {
  const tableEl = document.getElementById('draught-config-tbody');
  if (!tableEl) return;

  let cfg;
  try {
    cfg = await fetchFormConfig();
  } catch (err) {
    showToast(err.message || 'Gagal memuat konfigurasi dari server', 'x');
    cfg = DEFAULT_FORM_CONFIG;
  }
  renderConfigTables(cfg);

  document.getElementById('add-draught-row').addEventListener('click', () => {
    const current = collectConfigFromTable();
    current.draught.push({ label: "Parameter Baru", key: "param_" + Date.now(), formula: "manual", unit: "m" });
    renderConfigTables(current);
  });
  document.getElementById('add-coa-row').addEventListener('click', () => {
    const current = collectConfigFromTable();
    current.coa.push({ label: "Parameter Baru", key: "param_" + Date.now(), unit: "%", basis: "keduanya" });
    renderConfigTables(current);
  });

  document.getElementById('config-save').addEventListener('click', async () => {
    const updated = collectConfigFromTable();
    try {
      await saveFormConfigApi(updated);
      showToast('Konfigurasi form & formula disimpan ke server', 'save');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan konfigurasi', 'x');
    }
  });

  document.getElementById('config-reset').addEventListener('click', () => {
    renderConfigTables(DEFAULT_FORM_CONFIG);
    showToast('Ditampilkan ulang ke default — klik Simpan untuk menerapkannya', 'refresh');
  });
});
