document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const errorBox = document.getElementById('login-error');
  const errorText = errorBox.querySelector('span');
  const pwInput = document.getElementById('password');
  const pwToggle = document.getElementById('pw-toggle');
  const roleToggle = document.getElementById('role-toggle');
  const submitBtn = form.querySelector('button[type=submit]');
  let selectedRole = 'operator';

  if (roleToggle) {
    roleToggle.querySelectorAll('.role-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        roleToggle.querySelectorAll('.role-option').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        selectedRole = btn.dataset.role;
      });
    });
  }

  pwToggle.addEventListener('click', () => {
    const showing = pwInput.type === 'text';
    pwInput.type = showing ? 'password' : 'text';
    pwToggle.innerHTML = ICON.svg(showing ? 'eye' : 'x', 15);
    pwToggle.setAttribute('aria-label', showing ? 'Tampilkan password' : 'Sembunyikan password');
  });

  function showError(message) {
    errorText.textContent = message;
    errorBox.classList.add('show');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = pwInput.value.trim();

    if (!username || !password) {
      showError('Username dan password wajib diisi.');
      return;
    }
    errorBox.classList.remove('show');
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';

    try {
      const result = await loginRequest(username, password, selectedRole);
      setSession({ token: result.token, username: result.user.username, name: result.user.name, role: result.user.role });
      window.location.href = selectedRole === 'verifikator'
        ? 'pages/verifikator-dashboard.html'
        : 'pages/dashboard.html';
    } catch (err) {
      showError(err.message || 'Gagal masuk. Periksa kembali username & password Anda.');
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
    }
  });
});
