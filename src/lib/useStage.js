import { useEffect, useState } from 'react';

// Design every screen at a fixed size and scale it to fit the window, like a game.
// Laptops and desktops get a 1440x900 stage; tall, narrow windows (phones) get 390x844.
export function useStage() {
  const read = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const phone = vw < 560 || (vw < 900 && vh > vw * 1.15);
    const W = phone ? 390 : 1440, H = phone ? 844 : 900;
    return { phone, W, H, scale: Math.min(vw / W, vh / H), band: phone ? 64 : 130 };
  };
  const [stage, setStage] = useState(read);
  useEffect(() => {
    const on = () => setStage(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return stage;
}
