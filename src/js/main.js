import {
  getSlugFromUrl,
  getGuestNameFromUrl,
  loadInvitationData,
  applyTheme,
  renderInvitation
} from './invitation-loader.js';
import {
  initCoverButton,
  initScrollReveal,
  initShareButtons,
  initLightbox
} from './interactions.js';

async function bootstrap() {
  const loader = document.getElementById('app-loader');
  const notFoundView = document.getElementById('not-found-view');
  const appRoot = document.getElementById('invitation-app');

  const slug = getSlugFromUrl();
  const guestName = getGuestNameFromUrl();
  const { data, notFound } = await loadInvitationData(slug);

  if (notFound || !data) {
    document.body.classList.remove('cover-active');
    if (notFoundView) notFoundView.classList.remove('is-hidden');
    if (loader) loader.classList.add('is-done');
    document.title = 'Undangan Tidak Ditemukan';
    return;
  }

  applyTheme(data.theme);
  const validGallery = renderInvitation(data, guestName);

  if (appRoot) appRoot.classList.remove('is-hidden');
  if (loader) loader.classList.add('is-done');

  initCoverButton();
  initScrollReveal();
  initShareButtons(data);
  initLightbox(validGallery);
}

document.addEventListener('DOMContentLoaded', bootstrap);
