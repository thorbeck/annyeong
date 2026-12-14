import '@thorbeck/embla/reset.css';
import '@thorbeck/embla/tokens.css';
import './styles.css';

import QRCode from 'qrcode';
import { EmblaButton, embla } from '@thorbeck/embla';
import { extractInstagramProfile, normalizeInstagramInput, type InstagramProfile } from './instagram';
import { loadProfile, removeProfile, saveProfile } from './storage';

embla.register(EmblaButton);

const appElement = document.querySelector<HTMLElement>('#app');
if (!appElement) throw new Error('Application root is missing.');
const app: HTMLElement = appElement;

let profile: InstagramProfile | null = null;
let pendingShare: InstagramProfile | null = null;
let storageIssue: 'unavailable' | 'malformed' | null = null;

function getStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const storage = getStorage();
if (storage) {
  const result = loadProfile(storage);
  profile = result.profile;
  storageIssue = result.issue;
} else {
  storageIssue = 'unavailable';
}

function consumeShareParameters(): void {
  const params = new URLSearchParams(window.location.search);
  const candidates = ['url', 'text', 'title']
    .map((name) => params.get(name))
    .filter((value): value is string => Boolean(value));

  for (const candidate of candidates) {
    const detected = extractInstagramProfile(candidate);
    if (detected) {
      pendingShare = detected;
      break;
    }
  }

  let changed = false;
  for (const name of ['url', 'text', 'title']) {
    if (params.has(name)) {
      params.delete(name);
      changed = true;
    }
  }

  if (changed) {
    const cleanUrl = `${window.location.pathname}${params.size ? `?${params.toString()}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', cleanUrl);
  }
}

consumeShareParameters();

function instagramIcon(): string {
  return `
    <svg class="platform-icon" viewBox="0 0 512 512" role="img" aria-label="Instagram">
      <defs>
        <linearGradient id="icon-gradient" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stop-color="#ffd600"/>
          <stop offset=".45" stop-color="#ff2d55"/>
          <stop offset="1" stop-color="#833ab4"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#icon-gradient)"/>
      <rect x="118" y="118" width="276" height="276" rx="76" fill="none" stroke="#fff" stroke-width="32"/>
      <circle cx="256" cy="256" r="68" fill="none" stroke="#fff" stroke-width="32"/>
      <circle cx="345" cy="166" r="18" fill="#fff"/>
    </svg>`;
}

function emblaButton(label: string, variant: 'primary' | 'secondary' | 'danger' = 'secondary'): HTMLElement {
  const button = document.createElement('embla-button');
  button.setAttribute('variant', variant);
  button.setAttribute('type', 'button');
  button.textContent = label;
  return button;
}

function setFeedback(message: string, error = false): void {
  const feedback = app?.querySelector<HTMLElement>('.feedback');
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.toggle('error', error);
}

async function copyProfileUrl(url: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(url);
    setFeedback('Profile URL copied.');
  } catch {
    setFeedback('Copy is unavailable. Select and copy the profile URL.', true);
  }
}

async function pasteFromClipboard(input: HTMLInputElement): Promise<void> {
  if (!navigator.clipboard?.readText) {
    setFeedback('Clipboard paste is unavailable. Enter the profile manually.', true);
    return;
  }

  try {
    input.value = await navigator.clipboard.readText();
    input.focus();
  } catch {
    setFeedback('Clipboard access was denied. Enter the profile manually.', true);
  }
}

async function renderProfile(): Promise<void> {
  if (!profile) {
    renderSetup();
    return;
  }

  app.innerHTML = `
    <section class="app-shell">
      <article class="card" aria-labelledby="profile-heading">
        ${instagramIcon()}
        <h1 id="profile-heading" class="username">@${escapeHtml(profile.username)}</h1>
        <img class="qr-image" alt="QR code for @${escapeHtml(profile.username)} on Instagram" />
        <div class="actions">
          <div class="action-row" id="primary-actions"></div>
          <div class="action-row" id="secondary-actions"></div>
        </div>
        <p class="feedback" role="status" aria-live="polite"></p>
        ${pendingShare ? renderShareConfirmation(profile, pendingShare) : ''}
      </article>
    </section>`;

  const qrImage = app.querySelector<HTMLImageElement>('.qr-image');
  if (qrImage) {
    try {
      qrImage.src = await QRCode.toDataURL(profile.url, {
        width: 512,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: { dark: '#000000ff', light: '#ffffffff' },
      });
    } catch {
      setFeedback('The QR code could not be generated.', true);
    }
  }

  const primaryActions = app.querySelector('#primary-actions');
  const openButton = emblaButton('Open Instagram', 'primary');
  openButton.addEventListener('click', () => window.open(profile?.url, '_blank', 'noopener,noreferrer'));
  const copyButton = emblaButton('Copy URL');
  copyButton.addEventListener('click', () => void copyProfileUrl(profile?.url ?? ''));
  primaryActions?.append(openButton, copyButton);

  const secondaryActions = app.querySelector('#secondary-actions');
  const editButton = emblaButton('Edit');
  editButton.addEventListener('click', renderSetup);
  const removeButton = emblaButton('Remove', 'danger');
  removeButton.addEventListener('click', removeSavedProfile);
  secondaryActions?.append(editButton, removeButton);

  bindShareConfirmation();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderShareConfirmation(existing: InstagramProfile | null, incoming: InstagramProfile): string {
  const description = existing
    ? existing.username === incoming.username
      ? `@${escapeHtml(incoming.username)} is already saved.`
      : `Replace @${escapeHtml(existing.username)} with @${escapeHtml(incoming.username)}?`
    : `Save @${escapeHtml(incoming.username)}?`;

  return `
    <section class="share-confirmation" aria-labelledby="share-heading">
      <h2 id="share-heading">Save shared profile?</h2>
      <p>${description}</p>
      <div class="action-row" id="share-actions"></div>
    </section>`;
}

function bindShareConfirmation(): void {
  const actions = app.querySelector('#share-actions');
  if (!actions || !pendingShare) return;

  const incoming = pendingShare;
  const saveButton = emblaButton(profile ? 'Replace profile' : 'Save profile', 'primary');
  saveButton.addEventListener('click', () => {
    if (!storage) {
      setFeedback('Local storage is unavailable.', true);
      pendingShare = null;
      renderProfile();
      return;
    }
    if (!saveProfile(storage, incoming)) {
      setFeedback('The profile could not be saved.', true);
      return;
    }
    profile = incoming;
    pendingShare = null;
    storageIssue = null;
    void renderProfile();
  });

  const cancelButton = emblaButton('Cancel');
  cancelButton.addEventListener('click', () => {
    pendingShare = null;
    void renderProfile();
  });
  actions.append(saveButton, cancelButton);
}

function renderSetup(): void {
  app.innerHTML = `
    <section class="app-shell">
      <article class="card" aria-labelledby="setup-heading">
        ${instagramIcon()}
        <h1 id="setup-heading">${profile ? 'Edit Instagram profile' : 'Add Instagram profile'}</h1>
        <form class="form" id="profile-form" novalidate>
          <div class="field">
            <label for="instagram-input">Username or profile URL</label>
            <input id="instagram-input" name="instagram" type="text"
              autocomplete="off" spellcheck="false"
              placeholder="@username or https://instagram.com/username"
              value="${profile ? escapeHtml(profile.username) : ''}" />
          </div>
          <div class="action-row" id="setup-actions"></div>
          <p class="feedback" role="status" aria-live="polite"></p>
        </form>
        ${pendingShare ? renderShareConfirmation(profile, pendingShare) : ''}
      </article>
    </section>`;

  const input = app.querySelector<HTMLInputElement>('#instagram-input');
  const setupActions = app.querySelector('#setup-actions');
  const saveButton = emblaButton(profile ? 'Update profile' : 'Save profile', 'primary');
  const pasteButton = emblaButton('Paste');

  if (input) {
    saveButton.addEventListener('click', () => submitProfile(input));
    pasteButton.addEventListener('click', () => void pasteFromClipboard(input));
  }
  setupActions?.append(saveButton, pasteButton);

  const form = app.querySelector<HTMLFormElement>('#profile-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (input) submitProfile(input);
  });

  bindShareConfirmation();

  if (storageIssue === 'unavailable') {
    setFeedback('Local storage is unavailable. This profile may not survive closing the app.', true);
  } else if (storageIssue === 'malformed') {
    setFeedback('Saved profile data was invalid and could not be loaded.', true);
  }
}

function submitProfile(input: HTMLInputElement): void {
  const normalized = normalizeInstagramInput(input.value);
  if (!normalized) {
    setFeedback('Enter a valid Instagram username or profile URL.', true);
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }

  input.removeAttribute('aria-invalid');
  if (!storage) {
    setFeedback('Local storage is unavailable.', true);
    return;
  }

  if (!saveProfile(storage, normalized)) {
    setFeedback('The profile could not be saved.', true);
    return;
  }

  profile = normalized;
  pendingShare = null;
  storageIssue = null;
  void renderProfile();
}

function removeSavedProfile(): void {
  if (!storage) {
    setFeedback('Local storage is unavailable.', true);
    return;
  }

  if (!removeProfile(storage)) {
    setFeedback('The saved profile could not be removed.', true);
    return;
  }

  profile = null;
  pendingShare = null;
  renderSetup();
}

void renderProfile();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js');
  });
}
