/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50: '#F0F4F9',
          100: '#DCE4EE',
          200: '#B9C9DC',
          300: '#8EA9C5',
          400: '#5E83AA',
          500: '#3E648F',
          600: '#2E86AB',
          700: '#1E3A5F',
          800: '#172D4B',
          900: '#0F1E33',
          950: '#0A1524',
        },
        risk: {
          critical: '#8B0000',
          high: '#DC2626',
          medium: '#D97706',
          low: '#059669',
        },
        paper: {
          50: '#FAFBFC',
          100: '#F8FAFC',
          200: '#F1F5F9',
          300: '#E2E8F0',
          400: '#CBD5E1',
          500: '#94A3B8',
        },
      },
      boxShadow: {
        'panel': '0 1px 2px 0 rgba(15, 30, 51, 0.04), 0 1px 3px 0 rgba(15, 30, 51, 0.06)',
        'panel-hover': '0 4px 6px -1px rgba(15, 30, 51, 0.08), 0 2px 4px -2px rgba(15, 30, 51, 0.06)',
        'inset-paper': 'inset 0 1px 0 0 rgba(255,255,255,0.8)',
      },
      borderRadius: {
        'sm': '3px',
        DEFAULT: '4px',
        'md': '5px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
