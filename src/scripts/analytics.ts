declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const DEVICE_ID_KEY = 'nd-device-id';
const PAGE_STARTED_AT = performance.now();
const TRACE_ID = crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
let traceSequence = 0;
let activeScreenStartedAt = performance.now();
let accumulatedActiveScreenMs = 0;
const sectionIds = [
  'haveli-gate',
  'date-reveal',
  'hero',
  'blessings',
  'events',
  'ev-mandap',
  'ev-haldi',
  'ev-bhojan',
  'ev-jaan',
  'ev-hast',
  'couple',
  'gallery',
  'rsvp',
  'countdown',
  'footer',
] as const;

const sectionIndex = new Map(sectionIds.map((id, index) => [id, index]));
const sectionEventNames: Record<(typeof sectionIds)[number], string> = {
  'haveli-gate': 'haveli_gate',
  'date-reveal': 'date_reveal',
  hero: 'hero',
  blessings: 'blessings',
  events: 'events',
  'ev-mandap': 'mandap',
  'ev-haldi': 'haldi',
  'ev-bhojan': 'bhojan',
  'ev-jaan': 'jaan',
  'ev-hast': 'hast_melap',
  couple: 'couple',
  gallery: 'gallery',
  rsvp: 'rsvp',
  countdown: 'countdown',
  footer: 'footer',
};
const sectionElements = sectionIds
  .map((id) => ({ id, element: document.getElementById(id) }))
  .filter((entry): entry is { id: (typeof sectionIds)[number]; element: HTMLElement } => Boolean(entry.element));
const dateRevealLanded = document.getElementById('date-reveal-landed');

const params = new URLSearchParams(window.location.search);
const rawLinkName = params.get('name');
const linkName = rawLinkName ? rawLinkName : '(direct)';
let deviceId: string | null = null;

try {
  deviceId = localStorage.getItem(DEVICE_ID_KEY);
} catch (error) {
  console.warn('Device ID storage is unavailable; using a page-session ID.', error);
}

if (!deviceId) {
  deviceId = crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  try {
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  } catch (error) {
    console.warn('Device ID could not be persisted; it will reset on the next page load.', error);
  }
}

function gtag(eventName: string, parameters: Record<string, unknown>) {
  window.gtag?.('event', eventName, parameters);
}

function eventParameters(extra: Record<string, unknown> = {}) {
  traceSequence += 1;
  return {
    invitation_person: linkName,
    device_id: deviceId,
    trace_id: TRACE_ID,
    trace_sequence: traceSequence,
    ...extra,
  };
}

gtag('invitation_open', eventParameters({
  page_location: window.location.href,
  page_referrer: document.referrer || '(direct)',
}));

let gateOpened = false;

let lastSectionId = sectionElements[0]?.id ?? 'haveli-gate';
let lastSectionIndex = sectionIndex.get(lastSectionId) ?? 0;
const reachedSections = new Set<string>();
const visibleSections = new Set<string>();
const activeSections = new Set<string>();
const sectionStartedAt = new Map<string, number>();
const sectionAccumulatedMs = new Map<string, number>();
const visibleRatios = new Map<string, number>();

function updateLastSection(sectionId: string) {
  lastSectionId = sectionId;
  lastSectionIndex = sectionIndex.get(sectionId) ?? -1;
}

function sendSectionReached(sectionId: string) {
  if (reachedSections.has(sectionId)) return;
  reachedSections.add(sectionId);
  updateLastSection(sectionId);
  gtag(`section_${sectionEventNames[sectionId]}_view_started`, eventParameters({
    section_id: sectionId,
    section_index: sectionIndex.get(sectionId) ?? -1,
    reach_ms: Math.round(performance.now() - PAGE_STARTED_AT),
  }));
}

function startSection(sectionId: string) {
  if (activeSections.has(sectionId)) return;
  activeSections.add(sectionId);
  sectionStartedAt.set(sectionId, performance.now());
}

function stopSection(sectionId: string, sendEvent = true) {
  if (!activeSections.has(sectionId)) return;
  const startedAt = sectionStartedAt.get(sectionId) ?? performance.now();
  const elapsed = performance.now() - startedAt;
  activeSections.delete(sectionId);
  sectionStartedAt.delete(sectionId);
  const accumulated = (sectionAccumulatedMs.get(sectionId) ?? 0) + elapsed;
  sectionAccumulatedMs.set(sectionId, accumulated);

  if (sendEvent && accumulated >= 250) {
    gtag(`section_${sectionEventNames[sectionId]}_view_time`, eventParameters({
      section_id: sectionId,
      section_index: sectionIndex.get(sectionId) ?? -1,
      dwell_ms: Math.round(accumulated),
    }));
    sectionAccumulatedMs.delete(sectionId);
  }
}

function stopAllSections(sendEvent = true) {
  for (const sectionId of [...activeSections]) stopSection(sectionId, sendEvent);
}

function startVisibleSections() {
  if (document.visibilityState !== 'visible') return;
  for (const sectionId of visibleSections) startSection(sectionId);
}

function getActiveScreenMs() {
  if (document.visibilityState !== 'visible') return accumulatedActiveScreenMs;
  return accumulatedActiveScreenMs + performance.now() - activeScreenStartedAt;
}

function getExitSection() {
  let exitSectionId = lastSectionId;
  let exitRatio = -1;

  for (const sectionId of visibleSections) {
    const ratio = visibleRatios.get(sectionId) ?? 0;
    if (ratio > exitRatio) {
      exitSectionId = sectionId;
      exitRatio = ratio;
    }
  }

  return exitSectionId;
}

function getSectionDwellMs(sectionId: string) {
  const accumulated = sectionAccumulatedMs.get(sectionId) ?? 0;
  if (!activeSections.has(sectionId)) return accumulated;
  return accumulated + performance.now() - (sectionStartedAt.get(sectionId) ?? performance.now());
}

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const sectionId = (entry.target as HTMLElement).id;
    const isMeaningfullyVisible = sectionId === 'events'
      ? entry.isIntersecting
      : entry.isIntersecting && entry.intersectionRatio >= 0.25;
    if ((sectionId === 'hero' || sectionId === 'date-reveal') && !gateOpened) return;
    if (isMeaningfullyVisible) {
      visibleSections.add(sectionId);
      visibleRatios.set(sectionId, entry.intersectionRatio);
      sendSectionReached(sectionId);
      startSection(sectionId);
    } else {
      visibleSections.delete(sectionId);
      visibleRatios.delete(sectionId);
      stopSection(sectionId);
    }
  }
}, { threshold: [0, 0.25, 0.5, 0.75, 1] });

for (const { element } of sectionElements) observer.observe(element);

if (dateRevealLanded) {
  const dateRevealLandedObserver = new IntersectionObserver((entries) => {
    if (!entries[0]?.isIntersecting || !gateOpened) return;
    visibleSections.add('date-reveal');
    visibleRatios.set('date-reveal', 1);
    sendSectionReached('date-reveal');
    startSection('date-reveal');
  }, { threshold: [0.1] });
  dateRevealLandedObserver.observe(dateRevealLanded);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    accumulatedActiveScreenMs += performance.now() - activeScreenStartedAt;
    stopAllSections();
  } else {
    activeScreenStartedAt = performance.now();
    startVisibleSections();
  }
});

window.addEventListener('haveli:open', () => {
  gateOpened = true;
  const gateOpenMs = Math.round(performance.now() - PAGE_STARTED_AT);
  gtag('gate_opened', eventParameters({
    gate_open_ms: gateOpenMs,
  }));
  gtag('hero_page_landed', eventParameters({
    hero_landed_ms: gateOpenMs,
  }));
  stopSection('haveli-gate', false);
  visibleSections.delete('haveli-gate');
  visibleRatios.delete('haveli-gate');
  visibleSections.add('hero');
  visibleRatios.set('hero', 1);
  sendSectionReached('hero');
  startSection('hero');
});

window.addEventListener('pagehide', () => {
  const exitSectionId = getExitSection();
  const exitSectionDwellMs = getSectionDwellMs(exitSectionId);
  const screenTimeMs = getActiveScreenMs();
  stopAllSections();
  gtag('invitation_exit', eventParameters({
    exit_section_id: exitSectionId,
    exit_section_index: sectionIndex.get(exitSectionId) ?? -1,
    exit_section_dwell_ms: Math.round(exitSectionDwellMs),
    screen_time_ms: Math.round(screenTimeMs),
    elapsed_time_ms: Math.round(performance.now() - PAGE_STARTED_AT),
    exit_reason: 'pagehide',
  }));
});
