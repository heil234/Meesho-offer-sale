/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: { xs: '400px', sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1440px' },
    extend: {
      colors: {
        primary: { DEFAULT: token('primary'), dark: token('primary-dark'), soft: token('primary-soft') },
        secondary: { DEFAULT: token('secondary'), soft: token('secondary-soft') },
        background: token('background'),
        surface: { DEFAULT: token('surface'), muted: token('surface-muted') },
        ink: { DEFAULT: token('text'), muted: token('text-muted'), subtle: token('text-subtle') },
        line: token('border'),
        success: { DEFAULT: token('success'), soft: token('success-soft') },
        warning: { DEFAULT: token('warning'), soft: token('warning-soft') },
        error: { DEFAULT: token('error'), soft: token('error-soft') },
        info: { DEFAULT: token('info'), soft: token('info-soft') },
      },
      fontFamily: {
        sans: ['Mulish', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      maxWidth: { container: '1280px' },
      borderRadius: { card: '12px' },
      boxShadow: {
        card: '0 1px 2px rgb(16 24 40 / 0.04), 0 4px 16px rgb(16 24 40 / 0.06)',
        lift: '0 8px 28px rgb(16 24 40 / 0.12)',
        nav: '0 -2px 12px rgb(16 24 40 / 0.08)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'fade-up': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-in': { from: { transform: 'translateX(-100%)' }, to: { transform: 'none' } },
        'slide-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        pop: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.35)' }, '100%': { transform: 'scale(1)' } },
        'toast-in': { from: { opacity: '0', transform: 'translate(-50%, 16px)' }, to: { opacity: '1', transform: 'translate(-50%, 0)' } },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
        'fade-up': 'fade-up .28s ease-out both',
        'fade-in': 'fade-in .2s ease-out both',
        'slide-in': 'slide-in .25s ease-out both',
        'slide-up': 'slide-up .25s ease-out both',
        pop: 'pop .35s ease-out',
        'toast-in': 'toast-in .22s ease-out both',
      },
    },
  },
  plugins: [],
};
