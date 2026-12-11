import { useEffect, useRef } from 'react';

// Background music. Put royalty-free tracks in public/music/ with these names.
// Browsers only allow sound after the user clicks something, so playback starts on the first click.
export const TRACKS = [
    { name: 'Calm lo-fi', src: '/music/lofi.mp3' },
  { name: 'Upbeat chiptune', src: '/music/chiptune.mp3' }
];

export function useMusic({ on, volume, track }) {
  const audio = useRef(null);
  useEffect(() => {
    const a = new Audio();
    a.loop = true;
    audio.current = a;
    const unlock = () => { if (a.dataset.on === '1') a.play().catch(() => {}); };
    window.addEventListener('pointerdown', unlock);
    return () => { window.removeEventListener('pointerdown', unlock); a.pause(); };
  }, []);
  useEffect(() => {
    const a = audio.current; if (!a) return;
    const src = TRACKS[track]?.src;
    if (src && !a.src.endsWith(src)) a.src = src;
    a.volume = volume / 100;
    a.dataset.on = on ? '1' : '0';
    if (on) a.play().catch(() => {}); else a.pause(); // fails quietly if the file is missing or not yet allowed
  }, [on, volume, track]);
}
