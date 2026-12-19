export type Lang = 'en' | 'gu';

const root = document.documentElement;
const KEY = 'nd-lang';

export function getLang(): Lang {
  return root.dataset.lang === 'en' ? 'en' : 'gu';
}

/** Pick the string for the active language. */
export function tr(en: string, gu: string) {
  return getLang() === 'en' ? en : gu;
}

function applyAttrs(lang: Lang) {
  document.querySelectorAll<HTMLElement>('[data-ph-en]').forEach((el) => {
    el.setAttribute('placeholder', (lang === 'en' ? el.dataset.phEn : el.dataset.phGu) ?? '');
  });
  document.querySelectorAll<HTMLElement>('[data-aria-en]').forEach((el) => {
    el.setAttribute('aria-label', (lang === 'en' ? el.dataset.ariaEn : el.dataset.ariaGu) ?? '');
  });
}

export function setLang(lang: Lang) {
  root.dataset.lang = lang;
  root.lang = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* storage unavailable */
  }
  applyAttrs(lang);
  window.dispatchEvent(new CustomEvent('lang:change', { detail: { lang } }));
}

export function onLangChange(cb: (lang: Lang) => void) {
  window.addEventListener('lang:change', (e) => cb((e as CustomEvent).detail.lang));
}

applyAttrs(getLang());

/** Guest name from `?name=`, trimmed and length-limited; rendered only via textContent. */
export function guestName(): string {
  const raw = new URLSearchParams(location.search).get('name') ?? '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, 40);
}
