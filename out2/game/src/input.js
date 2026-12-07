// Input is state, not events: handlers write into this object and the game loop reads it.
// Mouse and touch report logical 1280x720 coordinates; the keyboard reports named keys.
// The cursor type is derived from the hotspot under the pointer (talk / take / use /
// look / exit / walk), so the cursor itself answers what will happen — criterion 3.
import { FIELD } from './config.js';

export const CURSOR = {
  walk: 'default',
  talk: 'pointer',
  take: 'pointer',
  use: 'pointer',
  look: 'help',
  read: 'pointer',
  exit: 'pointer',
};

export function createInput(canvas) {
  const input = {
    pointer: { x: -1, y: -1, inside: false },
    clicked: null,
    pressedKey: null,
  };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    input.pointer.x = p.x;
    input.pointer.y = p.y;
    input.pointer.inside = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    input.pointer.x = p.x;
    input.pointer.y = p.y;
    input.pointer.inside = true;
    input.clicked = { x: p.x, y: p.y };
    event.preventDefault();
  });
  canvas.addEventListener('pointerleave', () => { input.pointer.inside = false; });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.pressedKey = event.key;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}

/** Clear the one-frame click and key after the loop has read them. */
export function clearTransient(input) {
  input.clicked = null;
  input.pressedKey = null;
}
