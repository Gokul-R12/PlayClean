/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx,html}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif']
      },
      colors: {
        pc: {
          orange: {
            DEFAULT: '#D66F1F',
            light: '#E59A35',
            dark: '#9C3F0A'
          },
          cream: '#F4E7D2',
          offwhite: '#FAF7F2',
          'off-white': '#FAF7F2',
          brown: {
            DEFAULT: '#29170F',
            soft: '#6B4636'
          },
          teal: {
            muted: '#3D5665'
          }
        }
      },
      spacing: {
        4: '0.25rem',
        8: '0.5rem',
        12: '0.75rem',
        16: '1rem',
        24: '1.5rem',
        32: '2rem',
        40: '2.5rem',
        48: '3rem',
        64: '4rem',
      },
      borderRadius: {
        'md': '0.375rem',
        'lg': '0.75rem',
        'pill': '9999px',
        'circular': '50%'
      },
      boxShadow: {
        'soft': '0 4px 6px -1px rgba(41, 23, 15, 0.1), 0 2px 4px -1px rgba(41, 23, 15, 0.06)'
      }
    },
  },
  plugins: [],
}
