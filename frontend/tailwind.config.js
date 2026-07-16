/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#2563EB', hover: '#1D4ED8', light: '#DBEAFE' },
        secondary: { DEFAULT: '#7C3AED', hover: '#6D28D9', light: '#EDE9FE' },
        accent: { DEFAULT: '#06B6D4', hover: '#0891B2', light: '#CFFAFE' },
        success: { DEFAULT: '#22C55E', light: '#DCFCE7' },
        warning: { DEFAULT: '#F59E0B', light: '#FEF3C7' },
        danger: { DEFAULT: '#EF4444', light: '#FEE2E2' },
        bg: { primary: '#0F172A', secondary: '#1E293B', tertiary: '#0D1424' },
        surface: { DEFAULT: '#1E293B', raised: '#243447', border: '#334155' },
        text: { primary: '#F8FAFC', secondary: '#94A3B8', muted: '#64748B' }
      },
      fontFamily: {
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    },
  },
  plugins: [],
}
