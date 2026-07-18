/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#030305',
        surface: '#0a0c14',
        surfaceLight: '#121626',
        primary: '#00f0ff',
        primaryHover: '#00d0e6',
        accent: '#b026ff',
        textMain: '#ffffff',
        textMuted: '#8b9bb4',
        border: '#1e2438',
        danger: '#ff2a55',
        warning: '#ffae00',
        success: '#00ff66'
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 20px rgba(0, 240, 255, 0.4)',
        'glow-accent': '0 0 20px rgba(176, 38, 255, 0.4)',
        'glow-danger': '0 0 20px rgba(255, 42, 85, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'blob': 'blob 7s infinite',
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 1, boxShadow: '0 0 20px rgba(0, 240, 255, 0.6)' },
          '50%': { opacity: .7, boxShadow: '0 0 10px rgba(0, 240, 255, 0.2)' },
        }
      }
    },
  },
  plugins: [],
}
