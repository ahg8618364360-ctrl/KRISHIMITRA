import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        agri: {
          primary: '#165B33',
          primaryDark: '#0F4425',
          secondary: '#E6F4EA',
          tint: '#CFEAD6',
          leaf: '#2E7D4F',
          bg: '#F7F9F5',
          surface: '#FFFFFF',
          border: '#DCE5DC',
          ink: '#16241B',
          muted: '#4B5E51',
          amberBg: '#FEF5E7',
          amberBorder: '#F5CBA7',
          amberText: '#935116',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans Kannada"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 2px 10px rgba(22, 91, 51, 0.06)',
        nav: '0 -2px 12px rgba(22, 36, 27, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
