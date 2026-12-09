(() => {
  'use strict';

  const pages = Array.from(document.querySelectorAll('.gift-page'));
  const dotBtns = Array.from(document.querySelectorAll('.dot-btn'));
  const prevBtn = document.getElementById('prevPageBtn');
  const nextBtn = document.getElementById('nextPageBtn');
  const pageIndicator = document.getElementById('pageIndicator');
  const nextTriggers = Array.from(document.querySelectorAll('.next-page-trigger'));
  const replayBtn = document.getElementById('replayGiftBtn');

  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');

  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');

  const fontDecrease = document.getElementById('fontDecrease');
  const fontIncrease = document.getElementById('fontIncrease');

  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const copyButtons = Array.from(document.querySelectorAll('.btn-copy-phone'));
  const toastNotice = document.getElementById('toastNotice');

  let currentPage = 0;
  let currentScale = 1;
  let currentLightboxIdx = 0;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastNotice) return;
    toastNotice.textContent = msg;
    toastNotice.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.classList.remove('show');
    }, 2400);
  }

  function updateMusicUI(isPlaying) {
    if (!musicToggle || !musicLabel) return;
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicLabel.textContent = isPlaying ? 'Nhạc: Đang phát' : 'Nhạc: Tắt';
  }

  async function startMusic() {
    if (!bgMusic) return;
    try {
      bgMusic.volume = 0.55;
      await bgMusic.play();
      updateMusicUI(true);
    } catch {
      updateMusicUI(false);
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      startMusic();
    } else {
      bgMusic.pause();
      updateMusicUI(false);
    }
  }

  function goToPage(index) {
    const target = Math.max(0, Math.min(pages.length - 1, index));
    currentPage = target;

    pages.forEach((page, idx) => {
      page.classList.toggle('active', idx === target);
    });
    dotBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === target);
    });

    if (prevBtn) prevBtn.disabled = target === 0;
    if (nextBtn) nextBtn.disabled = target === pages.length - 1;
    if (pageIndicator) pageIndicator.textContent = `Trang ${target + 1} / ${pages.length}`;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openGift() {
    if (welcomeOverlay) {
      welcomeOverlay.classList.add('is-hidden');
    }
    startMusic();
  }

  function adjustFontScale(delta) {
    currentScale = Math.max(0.85, Math.min(1.35, Number((currentScale + delta).toFixed(2))));
    document.documentElement.style.setProperty('--font-scale', String(currentScale));
    showToast(`Cỡ chữ: ${Math.round(currentScale * 100)}%`);
  }

  function openLightbox(idx) {
    if (!galleryCards.length || !lightboxModal) return;
    currentLightboxIdx = (idx + galleryCards.length) % galleryCards.length;
    const card = galleryCards[currentLightboxIdx];
    const img = card.querySelector('img');
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = card.dataset.caption || '';
    lightboxModal.hidden = false;
  }

  function closeLightbox() {
    if (lightboxModal) lightboxModal.hidden = true;
  }

  // Sự kiện mở thiệp
  if (openGiftBtn) openGiftBtn.addEventListener('click', openGift);
  if (musicToggle) musicToggle.addEventListener('click', toggleMusic);

  // Điều hướng 6 trang lộc
  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.page);
      if (!Number.isNaN(idx)) goToPage(idx);
    });
  });
  if (prevBtn) prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToPage(currentPage + 1));
  nextTriggers.forEach((el) => el.addEventListener('click', () => goToPage(currentPage + 1)));
  if (replayBtn) replayBtn.addEventListener('click', () => goToPage(0));

  // Cỡ chữ A- / A+
  if (fontDecrease) fontDecrease.addEventListener('click', () => adjustFontScale(-0.08));
  if (fontIncrease) fontIncrease.addEventListener('click', () => adjustFontScale(0.08));

  // Lightbox
  galleryCards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => openLightbox(currentLightboxIdx - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => openLightbox(currentLightboxIdx + 1));
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  // Phím mũi tên & Escape
  document.addEventListener('keydown', (e) => {
    if (lightboxModal && !lightboxModal.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(currentLightboxIdx - 1);
      if (e.key === 'ArrowRight') openLightbox(currentLightboxIdx + 1);
      return;
    }
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-hidden')) {
      if (e.key === 'Enter' || e.key === ' ') openGift();
      return;
    }
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
  });

  // Vuốt cảm ứng trên điện thoại
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (!touchStartX || (lightboxModal && !lightboxModal.hidden)) return;
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-hidden')) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
    touchStartX = 0;
    touchStartY = 0;
  }, { passive: true });

  // Sao chép số điện thoại
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const phone = btn.dataset.phone || '0902.65.2225';
      try {
        await navigator.clipboard.writeText(phone);
        showToast(`Đã sao chép số điện thoại: ${phone}`);
      } catch {
        showToast(`Số điện thoại: ${phone}`);
      }
    });
  });

  goToPage(0);
})();
