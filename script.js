(() => {
  const textarea = document.getElementById('entries');
  const applyBtn = document.getElementById('apply');
  const countEl = document.getElementById('count');
  const canvas = document.getElementById('wheel');
  const ctx = canvas.getContext('2d');
  const spinBtn = document.getElementById('spin');
  const resultEl = document.getElementById('result');
  const confettiLayer = document.getElementById('confetti-layer');

  const DEFAULTS = ['Pizza', 'Sushi', 'Tacos', 'Burgers', 'Salad'];
  textarea.value = DEFAULTS.join('\n');

  let entries = [];
  let totalRotation = 0;
  let spinning = false;

  const size = canvas.width;
  const center = size / 2;
  const radius = center - 6;

  function parseEntries() {
    return textarea.value
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  function colorForIndex(i, n) {
    const hue = Math.round((i * 360) / n) % 360;
    const light = i % 2 === 0 ? 56 : 46;
    return `hsl(${hue}, 68%, ${light}%)`;
  }

  function truncateText(text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let lo = 0, hi = text.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const candidate = text.slice(0, mid) + '…';
      if (ctx.measureText(candidate).width <= maxWidth) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    return lo > 0 ? text.slice(0, lo) + '…' : '…';
  }

  function drawWheel() {
    ctx.clearRect(0, 0, size, size);
    const n = entries.length;

    if (n === 0) {
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#2a1a3c';
      ctx.fill();
      ctx.fillStyle = '#b2a0c9';
      ctx.font = '600 18px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add some options to begin', center, center);
      return;
    }

    const slice = (Math.PI * 2) / n;
    const fontSize = n <= 6 ? 20 : n <= 10 ? 17 : n <= 16 ? 14 : 11;
    const maxTextWidth = radius * 0.62;

    for (let i = 0; i < n; i++) {
      const start = i * slice;
      const end = start + slice;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = colorForIndex(i, n);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(start + slice / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${fontSize}px Segoe UI, sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 3;
      const label = truncateText(entries[i], maxTextWidth);
      ctx.fillText(label, radius - 14, 0);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#150c20';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  function updateFromTextarea() {
    entries = parseEntries();
    countEl.textContent = `${entries.length} option${entries.length === 1 ? '' : 's'}`;
    drawWheel();
    spinBtn.disabled = entries.length < 2 || spinning;
    if (entries.length < 2) {
      resultEl.textContent = entries.length === 0
        ? 'Add at least two options to spin.'
        : 'Add one more option to spin.';
    } else {
      resultEl.textContent = '';
    }
  }

  function fireConfetti() {
    const colors = ['#ff3b3b', '#ffd23f', '#3fd3ff', '#7cff3f', '#ff8ffb'];
    const count = 60;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      const left = Math.random() * 100;
      const size = 6 + Math.random() * 6;
      const duration = 2.2 + Math.random() * 1.6;
      const delay = Math.random() * 0.3;
      piece.style.left = `${left}vw`;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * 0.4}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = `${duration}s`;
      piece.style.animationDelay = `${delay}s`;
      confettiLayer.appendChild(piece);
      setTimeout(() => piece.remove(), (duration + delay) * 1000 + 100);
    }
  }

  function spin() {
    if (spinning || entries.length < 2) return;
    spinning = true;
    spinBtn.disabled = true;
    resultEl.textContent = '';

    const n = entries.length;
    const winnerIndex = Math.floor(Math.random() * n);
    const slice = 360 / n;
    const margin = slice * 0.15;
    const targetAngleDeg = winnerIndex * slice + margin + Math.random() * (slice - margin * 2);

    const currentMod = ((totalRotation % 360) + 360) % 360;
    const desiredMod = ((270 - targetAngleDeg) % 360 + 360) % 360;
    const delta = ((desiredMod - currentMod) % 360 + 360) % 360;
    const minSpins = 6;
    totalRotation += delta + 360 * minSpins;

    canvas.style.transform = `rotate(${totalRotation}deg)`;

    const onEnd = () => {
      canvas.removeEventListener('transitionend', onEnd);
      spinning = false;
      spinBtn.disabled = entries.length < 2;
      resultEl.textContent = `🎉 ${entries[winnerIndex]}`;
      fireConfetti();
    };
    canvas.addEventListener('transitionend', onEnd);
  }

  applyBtn.addEventListener('click', updateFromTextarea);
  textarea.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      updateFromTextarea();
    }
  });
  spinBtn.addEventListener('click', spin);

  updateFromTextarea();
})();
