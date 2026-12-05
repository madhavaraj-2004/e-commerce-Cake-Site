/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        choco: {
          bg: '#FAFAFA',
          cream: '#FFF9F6',
          white: '#FFFFFF',
          dark: '#2C150D',
          rich: '#3D1E14',
          muted: '#6E4F44',
          border: '#EADBC8',
          amber: '#D97706',
          amberHover: '#B45309',
          rose: '#C85A32',
          roseHover: '#A84824'
        }
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem'
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif']
      },
      boxShadow: {
        'choco-soft': '0 4px 20px -2px rgba(44, 21, 13, 0.06), 0 2px 8px -2px rgba(44, 21, 13, 0.04)',
        'choco-hover': '0 12px 28px -4px rgba(44, 21, 13, 0.12), 0 4px 12px -2px rgba(44, 21, 13, 0.06)'
      }
    }
  },
  plugins: []
};
