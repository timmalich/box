import type { AudioSystem, Sfx } from '../game/types.js';

function createSfx(
  init: () => void,
  tone: (f: number, dur: number, type?: OscillatorType, vol?: number, slide?: number) => void,
): Sfx {
  return {
    jump() {
      init();
      tone(300, 0.12, 'square', 0.08, 600);
    },
    stomp() {
      init();
      tone(180, 0.15, 'sawtooth', 0.12, 60);
    },
    hurt() {
      init();
      tone(220, 0.25, 'sawtooth', 0.14, 70);
    },
    pop() {
      init();
      tone(500, 0.1, 'triangle', 0.12, 900);
    },
    chest() {
      init();
      tone(392, 0.12, 'triangle', 0.12);
      setTimeout(() => tone(523, 0.18, 'triangle', 0.12), 110);
    },
    transform() {
      init();
      tone(262, 0.5, 'sawtooth', 0.1, 1046);
    },
    sword() {
      init();
      tone(700, 0.08, 'square', 0.08, 1400);
    },
    tree() {
      init();
      tone(120, 0.2, 'sawtooth', 0.14, 50);
    },
    portal() {
      init();
      tone(440, 0.4, 'sine', 0.1, 880);
    },
    win() {
      init();
      [523, 659, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.12), i * 130));
    },
    lose() {
      init();
      [330, 262, 196, 131].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sawtooth', 0.1), i * 160));
    },
  };
}

export function createAudio(): AudioSystem {
  let ac: AudioContext | null = null;

  const init = (): void => {
    if (!ac) {
      try {
        const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtor) ac = new AudioCtor();
      } catch {
        ac = null;
      }
    }
    if (ac && ac.state === 'suspended') void ac.resume();
  };

  const tone = (
    f: number,
    dur: number,
    type: OscillatorType = 'square',
    vol = 0.12,
    slide?: number,
  ): void => {
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  };

  return {
    init,
    tone,
    sfx: createSfx(init, tone),
  };
}

export function createSilentAudio(): AudioSystem {
  const noop = (): void => {};
  const sfx: Sfx = {
    jump: noop,
    stomp: noop,
    hurt: noop,
    pop: noop,
    chest: noop,
    transform: noop,
    sword: noop,
    tree: noop,
    portal: noop,
    win: noop,
    lose: noop,
  };
  return { init: noop, tone: noop as AudioSystem['tone'], sfx };
}
