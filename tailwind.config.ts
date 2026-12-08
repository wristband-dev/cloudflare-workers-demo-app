import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/client/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        pink: '#e61eac',
      },
    },
  },
  plugins: [],
} satisfies Config;
