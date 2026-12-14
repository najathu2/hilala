import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'), surface: v('surface'), ink: v('ink'), muted: v('muted'), line: v('line'),
        primary: v('primary'), 'on-primary': v('on-primary'), soft: v('soft'), glow: v('glow'),
        gold: v('gold'), 'gold-soft': v('gold-soft'), lantern: v('lantern'),
        warn: v('warn'), 'warn-soft': v('warn-soft'), good: v('good'), 'good-soft': v('good-soft'),
        night: v('night'), dusk: v('dusk'),
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"Figtree Variable"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '22px' },
      boxShadow: { lift: '0 1px 2px rgb(0 0 0 / 0.04), 0 12px 32px rgb(20 27 46 / 0.16)' },
      minHeight: { tap: '44px' },
      minWidth: { tap: '44px' },
    },
  },
  plugins: [],
} satisfies Config;
