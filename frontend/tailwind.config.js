/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366f1',  // Indigo-500
          light: '#a5b4fc',   // Indigo-300
          dark: '#4338ca',    // Indigo-700
        },
        accent: {
          DEFAULT: '#fb7185',  // Rose-400
          light: '#fda4af',   // Rose-300
          dark: '#be123c',    // Rose-800
        },
        highlight: '#fbbf24', // Amber-400
        cold: '#38bdf8',     // Sky-400
        warm: '#fdba74',     // Orange-300
        darkBg: '#18181b',   // Zinc-900
        card: '#ffffff',
        border: '#e0e7ef',
      },
      boxShadow: {
        glow: '0 4px 32px 0 rgba(99,102,241,0.16)',
        neon: '0 6px 32px 0 rgba(251,113,133,0.18)',
      },
      borderRadius: {
        xl: '1.5rem',
        '3xl': '2rem',
        full: '9999px',
      },
      backgroundImage: {
        'radial-primary': 'radial-gradient(circle, #6366f1 40%, #a5b4fc 100%)',
        'radial-accent': 'radial-gradient(circle, #fb7185 30%, #fda4af 100%)',
      },
    },
  },
  plugins: [],
}