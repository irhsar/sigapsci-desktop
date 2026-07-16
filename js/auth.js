/**
 * SIGAP — modul otentikasi (terhubung ke sigapsci-api).
 * Sesi (token JWT + info pengguna) disimpan di localStorage kunci "sigap_session"
 * lewat fungsi getSession/setSession/clearSession yang didefinisikan di js/data.js.
 */

function logout() {
  clearSession();
  window.location.href = '../index.html';
}

function initUserUI() {
  const session = getSession();
  const name = (session && session.name) || (session && session.username) || 'Pengguna';
  const first = name.trim().split(' ')[0] || 'Pengguna';
  const initials = name.trim().split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'AW';

  document.querySelectorAll('[data-user-name]').forEach((el) => { el.textContent = name; });
  document.querySelectorAll('[data-user-name-short]').forEach((el) => { el.textContent = first + ' ' + (name.split(' ')[1] ? name.split(' ')[1][0] + '.' : ''); });
  document.querySelectorAll('[data-user-initials]').forEach((el) => { el.textContent = initials; });

  const role = (session && session.role) || 'operator';
  const roleLabel = role === 'verifikator' ? 'Verifikator' : 'Admin Survey';
  document.querySelectorAll('[data-role-label]').forEach((el) => { el.textContent = roleLabel; });
}

document.addEventListener('DOMContentLoaded', initUserUI);
