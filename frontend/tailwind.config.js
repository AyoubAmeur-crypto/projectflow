/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#5030E5',
          soft: 'rgba(80, 48, 229, 0.08)',
          tint: 'rgba(80, 48, 229, 0.2)',
        },
        ink: {
          DEFAULT: '#0D062D',
          muted: '#787486',
          count: '#625F6D',
        },
        surface: {
          canvas: '#F5F5F5',
          divider: '#DBDBDB',
          pill: '#E0E0E0',
        },
        priority: {
          lowBg: 'rgba(223, 168, 116, 0.2)',
          lowText: '#D58D49',
          mediumBg: 'rgba(80, 48, 229, 0.1)',
          mediumText: '#5030E5',
          highBg: 'rgba(216, 114, 125, 0.1)',
          highText: '#D8727D',
          doneBg: 'rgba(131, 194, 157, 0.2)',
          doneText: '#68B266',
        },
      },
      boxShadow: {
        shell: '0px 44px 84px 6px #D8D9DB',
      },
    },
  },
  plugins: [],
};
