/** @type {import('tailwindcss').Config} */
const withAlpha = (token: string) => `oklch(var(--${token}) / <alpha-value>)`;

const scale = (role: string) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((stop) => [
      stop,
      withAlpha(`${role}-${stop}`),
    ]),
  );

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: scale('background'),
        foreground: scale('foreground'),
        primary: scale('primary'),
        accent: scale('accent'),
        secondary: scale('secondary'),
      },
      fontFamily: {
        sans: ['var(--font-body)'],
        body: ['var(--font-body)'],
        heading: ['var(--font-heading)'],
        display: ['var(--font-heading)'],
        serif: ['var(--font-heading)'],
        label: ['var(--font-label)'],
      },
      maxWidth: {
        shell: '1240px',
      },
      borderRadius: {
        card: '1.25rem',
      },
      boxShadow: {
        soft: '0 2px 4px oklch(var(--foreground-950) / 0.04), 0 16px 36px -20px oklch(var(--foreground-950) / 0.22)',
        lift: '0 4px 10px oklch(var(--foreground-950) / 0.06), 0 30px 60px -28px oklch(var(--foreground-950) / 0.32)',
        glow: '0 18px 48px -18px oklch(var(--primary-600) / 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.6s ease-out both',
        'pop-in': 'pop-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'spin-slow': 'spin-slow 18s linear infinite',
      },
    },
  },
  plugins: [],
};