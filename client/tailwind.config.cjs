const defaultTheme = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['system-ui', ...defaultTheme.fontFamily.sans]
      },
      colors: {
        border: 'hsl(214, 32%, 20%)',
        background: 'hsl(222, 47%, 11%)',
        foreground: 'hsl(210, 40%, 98%)',
        primary: {
          DEFAULT: 'hsl(222, 84%, 56%)',
          foreground: 'hsl(210, 40%, 98%)'
        },
        muted: {
          DEFAULT: 'hsl(215, 25%, 17%)',
          foreground: 'hsl(215, 20%, 65%)'
        },
        card: {
          DEFAULT: 'hsl(222, 47%, 15%)',
          foreground: 'hsl(210, 40%, 98%)'
        }
      }
    }
  },
  plugins: []
};

