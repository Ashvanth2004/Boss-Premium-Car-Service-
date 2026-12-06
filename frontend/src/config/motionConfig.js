/**
 * Centralized Boss Car Services motion configuration.
 * Tweak speeds, delays, and easing curves here without touching component JSX.
 */
export const MOTION_CONFIG = {
  preloader: {
    durationMs: 1800,
    exitHoldMs: 120,
    revealDelayMs: 120,
    hideDelayMs: 820,
  },
  hero: {
    easePower: 'power4.out',
    suspensionEase: 'back.out(1.4)',
    headlineDuration: 0.72,
    carStagger: 0.12,
  },
  about: {
    wrenchRotationDeg: 14,
    wrenchStartScale: 0.92,
    wrenchEndScale: 1.04,
    scannerDuration: 0.95,
  },
  services: {
    liftStagger: 0.11,
    liftDuration: 0.65,
    extraPopStagger: 0.08,
  },
  appointment: {
    panelSlideDuration: 0.85,
  },
  contact: {
    checklistStagger: 0.1,
    checklistDuration: 0.5,
  },
  footer: {
    glowDuration: 0.7,
    linksDuration: 0.55,
  },
};
