/**
 * Interactions Module
 * Menangani tombol buka undangan, scroll reveal, share undangan, dan lightbox galeri.
 */

let toastTimer = null;

export function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2800);
}

/**
 * Tombol "Buka Undangan" pada Cover
 */
export function initCoverButton() {
  const openBtn = document.getElementById('btn-open-invitation');
  const cover = document.getElementById('section-cover');
  const main = document.getElementById('invitation-main');
  const opening = document.getElementById('section-opening');

  if (!openBtn || !cover || !main) return;

  openBtn.addEventListener('click', () => {
    cover.classList.add('cover--closing');
    document.body.classList.remove('cover-active');
    main.classList.add('is-visible');

    window.setTimeout(() => {
      cover.classList.add('cover--hidden');
      if (opening) {
        opening.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 520);
  });
}

/**
 * Scroll Reveal menggunakan IntersectionObserver
 */
export function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px'
    }
  );

  elements.forEach((el) => observer.observe(el));
}

/**
 * Tombol Share WhatsApp & Web Share API
 */
export function initShareButtons(data) {
  const waBtn = document.getElementById('btn-share-wa');
  const nativeBtn = document.getElementById('btn-share-native');

  const groomShort = (data.groomNickname || data.groomName).trim();
  const brideShort = (data.brideNickname || data.brideName).trim();
  const shareUrl = window.location.href;
  const shareTitle = `Undangan Pernikahan ${groomShort} & ${brideShort}`;
  const shareMessage = `Dengan penuh kebahagiaan, kami mengundang Anda untuk menghadiri pernikahan ${groomShort} & ${brideShort} pada ${data.weddingDate}.\n\nBuka undangan di sini:\n${shareUrl}`;

  if (waBtn) {
    waBtn.href = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  }

  if (nativeBtn) {
    nativeBtn.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: shareTitle,
            text: `Undangan Pernikahan ${groomShort} & ${brideShort} (${data.weddingDate})`,
            url: shareUrl
          });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Link undangan berhasil disalin');
      } catch {
        showToast('Salin link dari address bar browser Anda');
      }
    });
  }
}

/**
 * Lightbox Galeri Foto
 */
export function initLightbox(galleryImages) {
  if (!Array.isArray(galleryImages) || galleryImages.length === 0) return;

  const galleryGrid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (!galleryGrid || !lightbox || !lightboxImg) return;

  let currentIndex = 0;

  function openLightbox(index) {
    currentIndex = (index + galleryImages.length) % galleryImages.length;
    lightboxImg.src = galleryImages[currentIndex];
    lightbox.classList.add('is-open');
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
  }

  galleryGrid.addEventListener('click', (event) => {
    const item = event.target.closest('.gallery-item');
    if (!item) return;
    const index = Number(item.dataset.index || 0);
    openLightbox(index);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => openLightbox(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => openLightbox(currentIndex + 1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') openLightbox(currentIndex - 1);
    if (event.key === 'ArrowRight') openLightbox(currentIndex + 1);
  });
}
