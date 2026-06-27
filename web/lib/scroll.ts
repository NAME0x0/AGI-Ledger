// Shared scroll store + control.
// `progress` (0..1) is computed from the cinematic spacer's scroll position.
// `smoothed` is an eased follower the 3D scene reads (paced, never blows past).
// `paused` freezes the scene once scrolled into the reading coda.
// `scrollControl` lets the UI lock scrolling while a take is expanded (focus mode).
export const scroll = { progress: 0, smoothed: 0, paused: false };

export const scrollControl: { stop: () => void; start: () => void } = {
  stop: () => {},
  start: () => {},
};
