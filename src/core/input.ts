import type { AudioSystem, Input } from '../game/types.js';

export function createInput(): Input {
  const keys: Record<string, boolean> = {};
  const pressed: Record<string, boolean> = {};

  return {
    keys,
    pressed,
    press(key: string): boolean {
      if (pressed[key]) {
        pressed[key] = false;
        return true;
      }
      return false;
    },
  };
}

export function attachKeyboard(input: Input, audio: AudioSystem, target: Window = window): () => void {
  const onKeyDown = (event: KeyboardEvent): void => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
      event.preventDefault();
    }
    audio.init();
    if (!input.keys[event.key]) {
      input.pressed[event.key] = true;
    }
    input.keys[event.key] = true;
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    input.keys[event.key] = false;
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return () => {
    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
  };
}
