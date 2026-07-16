/**
 * SIGAP — Sistem Informasi Gesit Administrasi Operasional Proyek
 * Lapisan data terhubung ke backend bersama (sigapsci-api). Dokumen & konfigurasi form
 * disimpan di server (Upstash Redis) sehingga SIGAP Admin (desktop) dan SIGAP Mobile
 * membaca & menulis data yang sama secara real-time lewat API.
 *
 * Alur pemakaian di tiap halaman:
 *   1. Panggil `await ensureDocsLoaded()` sekali di awal sebelum merender apa pun.
 *   2. Setelah itu, `getAllDocs()` / `getDocById(id)` bisa dipakai secara sinkron (dari cache).
 *   3. Perubahan (edit/approve/reject) dikirim lewat `saveOverride(id, patch)` (async, PATCH ke API).
 */

/* ===== Sesi & token ===== */
const SIGAP_SESSION_KEY = 'sigap_session'; // { token, username, name, role }

function getSession() {
  try { return JSON.parse(localStorage.getItem(SIGAP_SESSION_KEY)) || null; }
  catch (e) { return null; }
}
function setSession(session) {
  localStorage.setItem(SIGAP_SESSION_KEY, JSON.stringify(session));
}
function clearSession() {
  localStorage.removeItem(SIGAP_SESSION_KEY);
}
function isLoggedIn() {
  return !!(getSession() && getSession().token);
}
function currentRoleDesktop() {
  const s = getSession();
  return (s && s.role) || 'operator';
}

/* ===== Pemanggilan API ===== */
async function apiFetch(path, options) {
  const session = getSession();
  const headers = { 'Content-Type': 'application/json', ...(options && options.headers) };
  if (session && session.token) headers['Authorization'] = 'Bearer ' + session.token;

  const res = await fetch(API_BASE_URL + path, { ...options, headers });
  let body = null;
  try { body = await res.json(); } catch (e) { /* respons kosong */ }

  if (!res.ok) {
    const message = (body && body.error) || `Permintaan gagal (${res.status})`;
    throw new Error(message);
  }
  return body;
}

async function loginRequest(username, password, role) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password, role })
  });
}

/* ===== Terjemahan status: kosakata API <-> kosakata tampilan desktop =====
 * API:     draft | submitted | verified | revision
 * Desktop: pending | progress | verified | revisi
 */
const STATUS_FROM_API = { draft: 'pending', submitted: 'progress', verified: 'verified', revision: 'revisi' };
const STATUS_TO_API = { pending: 'draft', progress: 'submitted', verified: 'verified', revisi: 'revision' };

function translateFromApi(doc) {
  return { ...doc, status: STATUS_FROM_API[doc.status] || doc.status };
}
function translateToApi(patch) {
  if (!patch || !patch.status) return patch;
  return { ...patch, status: STATUS_TO_API[patch.status] || patch.status };
}

/* ===== Cache dokumen (di memori tab ini) ===== */
let _docsCache = null;

async function ensureDocsLoaded(forceRefresh) {
  if (_docsCache && !forceRefresh) return _docsCache;
  const data = await apiFetch('/api/documents');
  _docsCache = data.documents.map(translateFromApi);
  return _docsCache;
}

function getAllDocs() {
  return _docsCache || [];
}
function getDocById(id) {
  return (_docsCache || []).find((d) => d.id === id) || null;
}

/** Kirim perubahan dokumen ke server (edit, approve, reject, dsb.) lalu perbarui cache lokal. */
async function saveOverride(id, patch) {
  const apiPatch = translateToApi(patch);
  const res = await apiFetch(`/api/documents/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(apiPatch)
  });
  const updated = translateFromApi(res.document);
  if (_docsCache) {
    const idx = _docsCache.findIndex((d) => d.id === id);
    if (idx !== -1) _docsCache[idx] = updated;
  }
  return updated;
}

/** Hapus dokumen (hanya untuk dokumen milik sendiri, peran Analis/Operator). */
async function deleteDocument(id) {
  await apiFetch(`/api/documents/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (_docsCache) {
    _docsCache = _docsCache.filter((d) => d.id !== id);
  }
}

/* ===== Konfigurasi Form & Formula (dipakai halaman Verifikator) ===== */
async function fetchFormConfig() {
  const res = await apiFetch('/api/form-config');
  return res.config;
}
async function saveFormConfigApi(cfg) {
  const res = await apiFetch('/api/form-config', { method: 'PUT', body: JSON.stringify(cfg) });
  return res.config;
}

function statusLabel(status) {
  return { verified: "Terverifikasi", progress: "Menunggu Verifikasi", pending: "Draft", revisi: "Perlu Revisi" }[status] || status;
}

/* ===== Data simulasi lain (belum terhubung backend — cukup demo) ===== */

const MONTHLY_DOC_COUNT = [
  { month: "Feb 2026", total: 128 },
  { month: "Mar 2026", total: 145 },
  { month: "Apr 2026", total: 132 },
  { month: "Mei 2026", total: 158 },
  { month: "Jun 2026", total: 171 },
  { month: "Jul 2026", total: 186 }
];

/** Arsip PDF per bulan untuk halaman Arsip Dokumen */
const ARCHIVE_FILES = {
  "Jul 2026": [
    { name: "COW_PTN3_0142_2026.pdf", size: "1.2 MB", date: "12 Jul 2026" },
    { name: "COA_PTN78_0141_2026.pdf", size: "980 KB", date: "09 Jul 2026" },
    { name: "COW_PTN3_0140_2026.pdf", size: "1.1 MB", date: "05 Jul 2026" },
    { name: "COA_PTN3_0139_2026.pdf", size: "1.0 MB", date: "01 Jul 2026" }
  ],
  "Jun 2026": [
    { name: "COW_PTN78_0138_2026.pdf", size: "1.3 MB", date: "28 Jun 2026" },
    { name: "COA_PTN3_0137_2026.pdf", size: "950 KB", date: "25 Jun 2026" },
    { name: "COW_PTN3_0136_2026.pdf", size: "1.2 MB", date: "20 Jun 2026" },
    { name: "COA_PTN78_0135_2026.pdf", size: "1.0 MB", date: "15 Jun 2026" }
  ]
};

const EMAIL_STATUS = [
  { certNo: "COW/PTN3/0141/2026", client: "PT. Paiton Energy", sentDate: "13 Jul 2026", status: "sent", opened: "Ya" },
  { certNo: "COA/PTN78/0140/2026", client: "PT. Paiton Energy", sentDate: "10 Jul 2026", status: "failed", opened: "—" },
  { certNo: "COW/PTN3/0139/2026", client: "PT. Paiton Energy", sentDate: "06 Jul 2026", status: "queued", opened: "—" },
  { certNo: "COA/PTN3/0138/2026", client: "PT. Paiton Energy", sentDate: "02 Jul 2026", status: "sent", opened: "Tidak" }
];
