declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const DEVICE_ID_KEY = 'nd-device-id';
const PAGE_STARTED_AT = performance.now();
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
const sectionElements = sectionIds
  .map((id) => ({ id, element: document.getElementById(id) }))
  .filter((entry): entry is { id: (typeof sectionIds)[number]; element: HTMLElement } => Boolean(entry.element));

const params = new URLSearchParams(window.location.search);
const linkName = params.get('name') ?? '(direct)';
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
  return {
    link_name: linkName,
    device_id: deviceId,
    ...extra,
  };
}

gtag('device_open', eventParameters());

let lastSectionId = sectionElements[0]?.id ?? 'haveli-gate';
let lastSectionIndex = sectionIndex.get(lastSectionId) ?? 0;
const reachedSections = new Set<string>();
const visibleSections = new Set<string>();
const activeSections = new Set<string>();
const sectionStartedAt = new Map<string, number>();
const sectionAccumulatedMs = new Map<string, number>();

function updateLastSection(sectionId: string) {
  lastSectionId = sectionId;
  lastSectionIndex = sectionIndex.get(sectionId) ?? -1;
}

function sendSectionReached(sectionId: string) {
  if (reachedSections.has(sectionId)) return;
  reachedSections.add(sectionId);
  updateLastSection(sectionId);
  gtag('section_reached', eventParameters({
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
    gtag('section_dwell', eventParameters({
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

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const sectionId = (entry.target as HTMLElement).id;
    const isMeaningfullyVisible = sectionId === 'events'
      ? entry.isIntersecting
      : entry.isIntersecting && entry.intersectionRatio >= 0.25;
    if (isMeaningfullyVisible) {
      visibleSections.add(sectionId);
      sendSectionReached(sectionId);
      startSection(sectionId);
    } else {
      visibleSections.delete(sectionId);
      stopSection(sectionId);
    }
  }
}, { threshold: [0, 0.25, 0.5, 0.75, 1] });

for (const { element } of sectionElements) observer.observe(element);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') stopAllSections();
  else startVisibleSections();
});

window.addEventListener('haveli:open', () => {
  stopSection('haveli-gate');
  visibleSections.delete('haveli-gate');
});

window.addEventListener('pagehide', () => {
  stopAllSections();
  gtag('visitor_dropoff', eventParameters({
    last_section_id: lastSectionId,
    last_section_index: lastSectionIndex,
    time_on_page_ms: Math.round(performance.now() - PAGE_STARTED_AT),
  }));
});
