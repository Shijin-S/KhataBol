/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#0c1515',
          dark: '#080e0e',
          surface: '#122020',
          card: '#122020',
          border: '#1a3030',
          hover: '#182b2b',
          muted: '#243a3a',
        },
        neon: {
          cyan: '#00edfe',
          cyanHover: '#00b8c4',
          cyanGlow: 'rgba(0, 237, 254, 0.25)',
        },
      },
      boxShadow: {
        'neon-sm': '0 0 10px rgba(0, 237, 254, 0.3)',
        'neon': '0 0 20px rgba(0, 237, 254, 0.4)',
        'neon-lg': '0 0 35px rgba(0, 237, 254, 0.5)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': {
            boxShadow: '0 0 15px rgba(0, 237, 254, 0.3), inset 0 0 10px rgba(0, 237, 254, 0.2)',
          },
          '50%': {
            boxShadow: '0 0 30px rgba(0, 237, 254, 0.7), inset 0 0 20px rgba(0, 237, 254, 0.4)',
          },
        },
      },
    },
  },
  plugins: [],
}
