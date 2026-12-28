import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge our type scale; otherwise it reads `text-body` as a
// colour and drops it when a real colour such as `text-ink` follows.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['display', 'h1', 'h2', 'h3', 'logo', 'body-l', 'body', 'body-s', 'note', 'note-s'],
        },
      ],
      shadow: [{ shadow: ['card', 'overlay'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
