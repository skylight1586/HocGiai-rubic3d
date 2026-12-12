/**
 * Bộ tổng hợp âm thanh cơ học Rubik 3D bằng Web Audio API (không cần tải file MP3 ngoài, chạy offline 100%)
 * Tạo tiếng xoay khớp nhựa (click/clack), tiếng xáo trộn (scramble), tiếng bấm nút và giai điệu hoàn thành!
 */
window.RubikSound = (function () {
  let ctx = null;
  let muted = localStorage.getItem('rubik_sound_muted') === '1';

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // Tiếng xoay tầng Rubik cơ học (tiếng trượt + tiếng khớp "tách" cuối nhịp)
  function playTurn(isPrime = false) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;

    // 1. Tiếng ma sát trượt nhẹ của các viên nhựa
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    const baseFreq = isPrime ? 210 : 250;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // 2. Tiếng "tách" khớp bi nam châm (magnet snap) ở cuối lượt xoay
    const snap = ac.createOscillator();
    const snapGain = ac.createGain();
    snap.type = 'sine';
    snap.frequency.setValueAtTime(isPrime ? 680 : 780, now + 0.08);
    snap.frequency.exponentialRampToValueAtTime(180, now + 0.14);

    snapGain.gain.setValueAtTime(0.001, now + 0.08);
    snapGain.gain.linearRampToValueAtTime(0.18, now + 0.09);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    snap.connect(snapGain);
    snapGain.connect(ac.destination);
    snap.start(now + 0.08);
    snap.stop(now + 0.16);
  }

  // Tiếng bấm nút UI nhẹ nhàng
  function playClick() {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // Giai điệu chúc mừng khi giải xong khối Rubik
  function playSolvedFanfare() {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
    notes.forEach((freq, i) => {
      const start = ac.currentTime + i * 0.09;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  function isMuted() { return muted; }
  function toggleMute() {
    muted = !muted;
    localStorage.setItem('rubik_sound_muted', muted ? '1' : '0');
    if (!muted) playClick();
    return muted;
  }

  return { playTurn, playClick, playSolvedFanfare, isMuted, toggleMute };
})();
