/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    // Type scale: nothing below 12px. 14px is the default UI size.
    fontSize: {
      xs:   ['0.75rem',  { lineHeight: '1.125rem' }], // 12 — meta, labels
      sm:   ['0.8125rem',{ lineHeight: '1.25rem'  }], // 13 — dense table cells
      base: ['0.875rem', { lineHeight: '1.375rem' }], // 14 — default UI text
      md:   ['1rem',     { lineHeight: '1.625rem' }], // 16 — body copy
      lg:   ['1.125rem', { lineHeight: '1.625rem' }], // 18 — card titles
      xl:   ['1.375rem', { lineHeight: '1.875rem' }], // 22 — page titles
      '2xl':['1.75rem',  { lineHeight: '2.125rem' }], // 28 — section hero
      '3xl':['2.25rem',  { lineHeight: '2.5rem'   }], // 36 — KPI numerals
    },
    extend: {
      colors: {
        canvas: '#F6F8FA',
        surface: '#FFFFFF',
        line: { DEFAULT: '#E3E8EF', strong: '#CDD5E0' },
        ink: { DEFAULT: '#0F172A', soft: '#475569', mute: '#7A8699' },
        brand: { 50:'#ECFDF3', 100:'#D1FAE2', 600:'#17874A', 700:'#15803D', 800:'#11642F' },
        danger: { 50:'#FEF2F2', 100:'#FEE2E2', 600:'#DC2626', 700:'#B91C1C' },
        warn:   { 50:'#FFFBEB', 100:'#FEF3C7', 600:'#D97706', 700:'#B45309' },
        info:   { 50:'#EFF6FF', 100:'#DBEAFE', 600:'#2563EB', 700:'#1D4ED8' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { xl: '0.75rem', '2xl': '1rem' },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
        raise: '0 2px 4px rgba(15,23,42,0.05), 0 8px 20px -10px rgba(15,23,42,0.12)',
        pop: '0 12px 32px -12px rgba(15,23,42,0.22)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.6)',
      },
      transitionDuration: { 150: '150ms', 200: '200ms' },
      keyframes: {
        fadeIn: { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'none' } },
        slideIn: { from: { transform: 'translateX(16px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
        riseIn: { from: { transform: 'translateY(8px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
        softPulse: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.35' } },
      },
      animation: {
        fadeIn: 'fadeIn 200ms ease-out both',
        slideIn: 'slideIn 220ms cubic-bezier(0.22,1,0.36,1) both',
        riseIn: 'riseIn 220ms ease-out both',
        softPulse: 'softPulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
