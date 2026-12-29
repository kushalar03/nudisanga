let current: { stop: () => void } | undefined;

export function stopAudioPlayback() {
  const previous = current;
  current = undefined;
  previous?.stop();
}

export function claimAudioPlayback(stop: () => void) {
  stopAudioPlayback();
  const claim = { stop };
  current = claim;
  return () => current === claim;
}

export function releaseAudioPlayback(stop: () => void) {
  if (current?.stop === stop) current = undefined;
}
