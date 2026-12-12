/**
 * Thành phần chuyên biệt: Hỏi cài đặt ứng dụng (PWA Install Prompt) ngay lần mở đầu tiên
 * Hỗ trợ đầy đủ: Android Chrome, Windows/macOS Edge/Chrome (1-chạm) và iPhone/iPad Safari (hướng dẫn trực quan)
 */
(function () {
  const STORAGE_KEY_FIRST_SEEN = 'rubik_pwa_first_visit_prompted_v1';
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  let deferredPrompt = null;

  // Inject CSS cho hộp thoại mời cài đặt lần đầu
  const style = document.createElement('style');
  style.textContent = `
    .pwa-first-overlay {
      position: fixed; inset: 0;
      background: rgba(2, 6, 23, 0.78);
      backdrop-filter: blur(6px);
      display: none; place-items: center;
      padding: 16px; z-index: 2000;
      animation: pwaFadeIn 0.25s ease;
    }
    .pwa-first-overlay.show { display: grid; }
    .pwa-first-card {
      background: linear-gradient(160deg, #1e293b 0%, #0f172a 100%);
      border: 1.5px solid #38bdf8;
      border-radius: 20px;
      padding: 20px;
      max-width: 390px; width: 100%;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
      color: #f8fafc;
      text-align: center;
    }
    .pwa-first-icon {
      width: 64px; height: 64px; border-radius: 16px;
      margin: 0 auto 12px;
      box-shadow: 0 8px 20px rgba(56, 189, 248, 0.35);
      display: block;
    }
    .pwa-first-card h3 { font-size: 18px; color: #38bdf8; margin-bottom: 6px; }
    .pwa-first-card p { font-size: 13px; color: #cbd5e1; line-height: 1.5; margin-bottom: 14px; }
    .pwa-ios-steps {
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 12px;
      padding: 10px 12px;
      text-align: left;
      font-size: 12.5px;
      color: #e2e8f0;
      margin-bottom: 14px;
      line-height: 1.55;
    }
    .pwa-first-actions { display: flex; gap: 8px; }
    .pwa-first-actions button {
      flex: 1; padding: 10px 12px; border-radius: 12px;
      font-weight: 700; font-size: 13px; cursor: pointer;
    }
    @keyframes pwaFadeIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
  `;
  document.head.appendChild(style);

  // Tạo DOM hộp thoại mời cài đặt lần đầu
  const overlay = document.createElement('div');
  overlay.className = 'pwa-first-overlay';
  overlay.id = 'pwaFirstVisitModal';
  overlay.innerHTML = `
    <div class="pwa-first-card">
      <img src="/icons/icon-192.png" alt="Rubik AI Coach 3D" class="pwa-first-icon" />
      <h3>📲 Cài Đặt Rubik AI Coach 3D</h3>
      <p>Cài ứng dụng lên màn hình chính để mở toàn màn hình, thao tác xoay khối 3D mượt mà và luyện tập ngay cả khi không có mạng!</p>
      <div id="pwaIosInstructions" class="pwa-ios-steps" style="display:none;">
        <div><strong>1.</strong> Nhấn nút <strong>Chia sẻ (Share)</strong> ở thanh dưới cùng Safari.</div>
        <div><strong>2.</strong> Chọn <strong>"Thêm vào MH chính" (Add to Home Screen)</strong>.</div>
        <div><strong>3.</strong> Nhấn <strong>Thêm (Add)</strong> ở góc trên bên phải.</div>
      </div>
      <div class="pwa-first-actions">
        <button id="pwaModalLaterBtn" style="background:#334155; border:1px solid #475569; color:#cbd5e1;">Để sau</button>
        <button id="pwaModalInstallBtn" style="background:linear-gradient(135deg,#16a34a,#15803d); border:1px solid #4ade80; color:#fff;">Cài đặt ngay</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const btnHeader = document.getElementById('btnInstallHeader');
  const topBanner = document.getElementById('installBanner');
  const iosBox = document.getElementById('pwaIosInstructions');
  const modalInstallBtn = document.getElementById('pwaModalInstallBtn');

  function showFirstVisitDialog() {
    if (isStandalone) return;
    if (localStorage.getItem(STORAGE_KEY_FIRST_SEEN)) return;
    if (isIos) {
      iosBox.style.display = 'block';
      modalInstallBtn.textContent = 'Đã hiểu cách cài';
    }
    overlay.classList.add('show');
    localStorage.setItem(STORAGE_KEY_FIRST_SEEN, '1');
  }

  async function handleInstallAction() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        overlay.classList.remove('show');
        if (topBanner) topBanner.classList.remove('show');
        if (btnHeader) btnHeader.style.display = 'none';
      }
      deferredPrompt = null;
    } else if (isIos) {
      iosBox.style.display = 'block';
      modalInstallBtn.textContent = 'Đã hiểu';
      overlay.classList.add('show');
    } else {
      overlay.classList.remove('show');
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (btnHeader) btnHeader.style.display = 'inline-block';
    if (topBanner && !localStorage.getItem('rubik_install_dismissed')) {
      topBanner.classList.add('show');
    }
    // Tự động bật hộp thoại mời cài đặt ngay lần đầu mở web
    setTimeout(showFirstVisitDialog, 900);
  });

  window.addEventListener('load', () => {
    if (isStandalone) return;
    if (isIos) {
      if (btnHeader) btnHeader.style.display = 'inline-block';
      if (topBanner && !localStorage.getItem('rubik_install_dismissed')) {
        topBanner.classList.add('show');
      }
      setTimeout(showFirstVisitDialog, 1100);
    }
  });

  window.addEventListener('appinstalled', () => {
    overlay.classList.remove('show');
    if (topBanner) topBanner.classList.remove('show');
    if (btnHeader) btnHeader.style.display = 'none';
  });

  modalInstallBtn.onclick = () => {
    if (isIos && !deferredPrompt) {
      overlay.classList.remove('show');
    } else {
      handleInstallAction();
    }
  };
  document.getElementById('pwaModalLaterBtn').onclick = () => overlay.classList.remove('show');
  if (btnHeader) btnHeader.onclick = handleInstallAction;
  const btnInstallNow = document.getElementById('btnInstallNow');
  if (btnInstallNow) btnInstallNow.onclick = handleInstallAction;
  const btnDismissInstall = document.getElementById('btnDismissInstall');
  if (btnDismissInstall) {
    btnDismissInstall.onclick = () => {
      if (topBanner) topBanner.classList.remove('show');
      localStorage.setItem('rubik_install_dismissed', '1');
    };
  }
})();
