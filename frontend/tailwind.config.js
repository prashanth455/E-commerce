/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f9',
          100: '#d7e0f0',
          200: '#b3c4e2',
          300: '#849fd0',
          400: '#5677b8',
          500: '#355698',
          600: '#243f7a',
          700: '#182f5f',
          800: '#10244a',
          900: '#0b1f3a',
          950: '#061224',
        },
        brand: {
          orange: '#f97316',
          orangeDark: '#ea580c',
          orangeLight: '#fff7ed',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px -2px rgba(11, 31, 58, 0.06), 0 1px 3px rgba(11, 31, 58, 0.04)',
        'card-hover': '0 14px 28px -8px rgba(11, 31, 58, 0.14), 0 4px 10px -4px rgba(11, 31, 58, 0.06)',
      },
    },
  },
  plugins: [],
};
