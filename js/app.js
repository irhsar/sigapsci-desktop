/* ===== SIGAP shared UI utilities ===== */

function showToast(message, iconName) {
  let el = document.getElementById('sigap-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sigap-toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.innerHTML = ICON.svg(iconName || 'check-circle', 15) + '<span></span>';
  el.querySelector('span').textContent = message;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2600);
}

/** Membuat sekumpulan chip filter saling eksklusif (class .chip-f) di dalam sebuah container */
function initChipFilter(container, onChange) {
  if (!container) return;
  const chips = Array.from(container.querySelectorAll('.chip-f'));
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      if (onChange) onChange(chip.textContent.trim());
    });
  });
}

/** Grafik batang sederhana: jumlah dokumen per bulan (menggantikan grafik tonase) */
function renderMonthlyDocChart(svgEl, data) {
  if (!svgEl) return;
  const w = 1100, h = 220, padBottom = 30, padTop = 16, gap = 28;
  const barW = (w - gap * (data.length + 1)) / data.length;
  const max = Math.max(...data.map(d => d.total)) * 1.15;
  let bars = '';
  let labels = '';
  data.forEach((d, i) => {
    const barH = ((h - padBottom - padTop) * d.total) / max;
    const x = gap + i * (barW + gap);
    const y = h - padBottom - barH;
    bars += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="8" fill="url(#sigapBarGrad)"></rect>`;
    bars += `<text x="${x + barW / 2}" y="${y - 10}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#1B1F27" font-weight="600">${d.total}</text>`;
    labels += `<text x="${x + barW / 2}" y="${h - 8}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#565E6D">${d.month}</text>`;
  });
  svgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svgEl.innerHTML = `
    <defs>
      <linearGradient id="sigapBarGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5B8CF7"/>
        <stop offset="100%" stop-color="#2F6FED"/>
      </linearGradient>
    </defs>
    <line x1="0" y1="${h - padBottom}" x2="${w}" y2="${h - padBottom}" stroke="#E6E9EF" stroke-width="1"/>
    ${bars}${labels}
  `;
}

/** Highlight menu sidebar aktif berdasarkan atribut data-page pada <body> */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.getAttribute('data-page');
  if (!page) return;
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-page') === page);
  });
});

/** Ambil parameter query string, mis. getParam('id') */
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
