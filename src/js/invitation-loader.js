/**
 * Invitation Loader & Renderer
 * Membaca slug dari URL, mengambil konfigurasi JSON pelanggan,
 * memvalidasi data, menerapkan tema, dan merender DOM secara aman.
 */

const VALID_THEMES = new Set([
  'ivory-gold',
  'sage-ivory',
  'dusty-rose',
  'midnight-champagne'
]);

/**
 * Mengambil slug undangan dari URL pathname atau query ?invitation=
 * Jika berada di root ("/"), mengembalikan "demo".
 */
export function getSlugFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get('invitation');
  if (querySlug && /^[a-z0-9-]+$/i.test(querySlug.trim())) {
    return querySlug.trim().toLowerCase();
  }

  const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!rawPath || rawPath === 'index.html') {
    return 'demo';
  }

  const firstSegment = rawPath.split('/')[0].trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(firstSegment)) {
    return null;
  }

  return firstSegment;
}

/**
 * Mengambil nama tamu dari parameter URL ?to=
 */
export function getGuestNameFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('to');
  if (!rawGuest) return 'Tamu Undangan';

  const cleaned = rawGuest.trim().slice(0, 80);
  return cleaned || 'Tamu Undangan';
}

/**
 * Memvalidasi URL agar aman digunakan pada src atau href.
 */
export function sanitizeUrl(url, { allowRelative = true } = {}) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }

  return '';
}

/**
 * Memuat file JSON undangan berdasarkan slug.
 */
export async function loadInvitationData(slug) {
  if (!slug) {
    return { data: null, notFound: true };
  }

  try {
    const response = await fetch(`/data/invitations/${encodeURIComponent(slug)}.json`, {
      headers: { Accept: 'application/json' }
    });

    if (!response.ok) {
      return { data: null, notFound: true };
    }

    const data = await response.json();
    if (!isValidInvitation(data)) {
      return { data: null, notFound: true };
    }

    return { data, notFound: false };
  } catch {
    return { data: null, notFound: true };
  }
}

/**
 * Validasi field wajib pada data undangan.
 */
function isValidInvitation(data) {
  if (!data || typeof data !== 'object') return false;
  const requiredFields = ['groomName', 'brideName', 'weddingDate'];
  return requiredFields.every(
    (field) => typeof data[field] === 'string' && data[field].trim().length > 0
  );
}

/**
 * Menerapkan tema preset atau kustom dari konfigurasi JSON.
 */
export function applyTheme(theme) {
  const root = document.documentElement;
  root.removeAttribute('data-theme');

  if (!theme) return;

  if (typeof theme === 'string') {
    const normalized = theme.trim().toLowerCase();
    if (VALID_THEMES.has(normalized) && normalized !== 'ivory-gold') {
      root.setAttribute('data-theme', normalized);
    }
    return;
  }

  if (typeof theme === 'object') {
    const map = {
      ivory: '--color-ivory',
      cream: '--color-cream',
      gold: '--color-gold',
      goldDark: '--color-gold-dark',
      softBrown: '--color-soft-brown',
      darkText: '--color-dark-text'
    };

    Object.entries(map).forEach(([key, cssVar]) => {
      const value = theme[key];
      if (typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value.trim())) {
        root.style.setProperty(cssVar, value.trim());
      }
    });
  }
}

/**
 * Helper aman untuk mengisi textContent elemen berdasarkan ID.
 */
function setText(id, value, fallback = '') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

/**
 * Merender satu kartu acara (Akad / Resepsi).
 * Mengembalikan true jika acara aktif dan ditampilkan.
 */
function renderEventCard(prefix, eventData, defaultTitle, defaultVenue) {
  const card = document.getElementById(`card-${prefix}`);
  if (!card) return false;

  const isEnabled =
    eventData &&
    typeof eventData === 'object' &&
    eventData.enabled !== false &&
    (eventData.date || eventData.time || eventData.venue);

  if (!isEnabled) {
    card.classList.add('is-hidden');
    return false;
  }

  card.classList.remove('is-hidden');
  setText(`${prefix}-title`, eventData.title, defaultTitle);
  setText(`${prefix}-date`, eventData.date, '-');
  setText(`${prefix}-time`, eventData.time, '-');

  const venueParts = [eventData.venue || defaultVenue, eventData.address].filter(Boolean);
  setText(`${prefix}-venue`, venueParts.join(' — '), '-');

  return true;
}

/**
 * Merender seluruh konten undangan ke DOM.
 */
export function renderInvitation(data, guestName) {
  const groomShort = (data.groomNickname || data.groomName).trim();
  const brideShort = (data.brideNickname || data.brideName).trim();
  const coupleDisplay = `${groomShort} & ${brideShort}`;

  document.title = `The Wedding of ${coupleDisplay}`;

  // Section 1: Cover
  setText('cover-groom-name', groomShort);
  setText('cover-bride-name', brideShort);
  setText('cover-date', data.weddingDate);
  setText('cover-guest-name', guestName, 'Tamu Undangan');

  const coverBg = document.getElementById('cover-bg');
  const coverUrl = sanitizeUrl(data.coverImage);
  if (coverBg && coverUrl) {
    coverBg.style.backgroundImage = `url("${coverUrl}")`;
  } else if (coverBg) {
    coverBg.style.background = 'linear-gradient(145deg, #38332E 0%, #5B4F43 55%, #38332E 100%)';
  }

  // Section 2: Pembukaan & Salam
  setText('opening-greeting', data.openingGreeting, 'Dengan Penuh Kebahagiaan');
  setText(
    'opening-text',
    data.openingText,
    'Dengan memohon doa dan restu, kami mengundang Anda untuk hadir dan berbagi kebahagiaan di hari pernikahan kami.'
  );
  setText('opening-couple', coupleDisplay);

  // Section 3: Profil Kedua Mempelai
  setText('groom-name', data.groomName);
  setText('groom-nickname', data.groomNickname ? `(${data.groomNickname})` : '');
  setText('groom-parents', data.groomParents);

  const groomImg = document.getElementById('groom-photo');
  const groomPhotoUrl = sanitizeUrl(data.groomPhoto);
  if (groomImg) {
    groomImg.src = groomPhotoUrl || '/assets/placeholder-groom.svg';
    groomImg.alt = `Foto ${data.groomName}`;
  }

  setText('bride-name', data.brideName);
  setText('bride-nickname', data.brideNickname ? `(${data.brideNickname})` : '');
  setText('bride-parents', data.brideParents);

  const brideImg = document.getElementById('bride-photo');
  const bridePhotoUrl = sanitizeUrl(data.bridePhoto);
  if (brideImg) {
    brideImg.src = bridePhotoUrl || '/assets/placeholder-bride.svg';
    brideImg.alt = `Foto ${data.brideName}`;
  }

  // Section 4: Detail Acara
  const hasAkad = renderEventCard('akad', data.akad, 'Akad Nikah', data.venueName);
  const hasReception = renderEventCard('reception', data.reception, 'Resepsi Pernikahan', data.venueName);

  const eventsSection = document.getElementById('section-events');
  const eventsGrid = document.getElementById('events-grid');
  if (eventsSection && eventsGrid) {
    const activeCount = Number(hasAkad) + Number(hasReception);
    if (activeCount === 0) {
      eventsSection.classList.add('is-hidden');
    } else {
      eventsSection.classList.remove('is-hidden');
      eventsGrid.classList.toggle('events-grid--single', activeCount === 1);
    }
  }

  // Section 5: Lokasi & Google Maps
  setText('location-venue-name', data.venueName, 'Lokasi Acara');
  setText('location-venue-address', data.venueAddress, '');

  const mapsBtn = document.getElementById('btn-google-maps');
  const safeMapsUrl = sanitizeUrl(data.googleMapsUrl, { allowRelative: false });
  if (mapsBtn) {
    if (safeMapsUrl) {
      mapsBtn.href = safeMapsUrl;
      mapsBtn.classList.remove('is-hidden');
    } else {
      mapsBtn.classList.add('is-hidden');
    }
  }

  const mapWrap = document.getElementById('location-map-wrap');
  const mapIframe = document.getElementById('location-map-iframe');
  const safeEmbedUrl = sanitizeUrl(data.googleMapsEmbedUrl, { allowRelative: false });
  if (mapWrap && mapIframe) {
    if (safeEmbedUrl) {
      mapIframe.src = safeEmbedUrl;
      mapWrap.classList.remove('is-hidden');
    } else {
      mapWrap.classList.add('is-hidden');
    }
  }

  // Section 6: Galeri Foto (Opsional)
  const gallerySection = document.getElementById('section-gallery');
  const galleryGrid = document.getElementById('gallery-grid');
  const validGallery =
    data.showGallery === true && Array.isArray(data.galleryImages)
      ? data.galleryImages.map((img) => sanitizeUrl(img)).filter(Boolean)
      : [];

  if (gallerySection && galleryGrid && validGallery.length > 0) {
    gallerySection.classList.remove('is-hidden');
    galleryGrid.innerHTML = '';

    validGallery.forEach((imgUrl, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-item';
      btn.dataset.index = String(index);
      btn.setAttribute('aria-label', `Buka foto galeri ${index + 1}`);

      const img = document.createElement('img');
      img.className = 'gallery-item__img';
      img.src = imgUrl;
      img.alt = `Galeri ${coupleDisplay} ${index + 1}`;
      img.loading = 'lazy';

      btn.appendChild(img);
      galleryGrid.appendChild(btn);
    });
  } else if (gallerySection) {
    gallerySection.classList.add('is-hidden');
  }

  // Section 7: Penutup
  setText(
    'closing-text',
    data.closingText,
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami atas kehadiran serta doa restu Bapak/Ibu/Saudara/i.'
  );
  setText('closing-couple', coupleDisplay);
  setText('footer-text', `${coupleDisplay} • ${data.weddingDate}`);

  const closingPhotoWrap = document.getElementById('closing-photo-wrap');
  const closingPhoto = document.getElementById('closing-photo');
  const closingPhotoUrl = sanitizeUrl(data.closingImage || data.coverImage);
  if (closingPhotoWrap && closingPhoto && closingPhotoUrl) {
    closingPhoto.src = closingPhotoUrl;
    closingPhoto.alt = `Foto ${coupleDisplay}`;
    closingPhotoWrap.classList.remove('is-hidden');
  } else if (closingPhotoWrap) {
    closingPhotoWrap.classList.add('is-hidden');
  }

  return validGallery;
}
