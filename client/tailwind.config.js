/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        omega: {
          black: '#000000',
          dark: '#262626',
          gray: '#737373',
          light: '#E5E5E5',
          offwhite: '#F5F5F5',
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        card: '0 4px 16px -2px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
};
