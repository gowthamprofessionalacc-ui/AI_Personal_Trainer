/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Vibrant HSL-based color palette
        primary: {
          DEFAULT: 'hsl(207, 90%, 54%)',
          light: 'hsl(207, 90%, 64%)',
          dark: 'hsl(207, 90%, 44%)',
          glow: 'hsla(207, 90%, 54%, 0.4)',
        },
        secondary: {
          DEFAULT: 'hsl(14, 100%, 57%)',
          light: 'hsl(14, 100%, 67%)',
          dark: 'hsl(14, 100%, 47%)',
          glow: 'hsla(14, 100%, 57%, 0.4)',
        },
        accent: {
          DEFAULT: 'hsl(122, 39%, 49%)',
          light: 'hsl(122, 39%, 59%)',
          dark: 'hsl(122, 39%, 39%)',
          glow: 'hsla(122, 39%, 49%, 0.4)',
        },
        purple: {
          DEFAULT: 'hsl(271, 76%, 53%)',
          light: 'hsl(271, 76%, 63%)',
          dark: 'hsl(271, 76%, 43%)',
          glow: 'hsla(271, 76%, 53%, 0.4)',
        },
        pink: {
          DEFAULT: 'hsl(340, 82%, 52%)',
          light: 'hsl(340, 82%, 62%)',
          dark: 'hsl(340, 82%, 42%)',
          glow: 'hsla(340, 82%, 52%, 0.4)',
        },
        dark: {
          DEFAULT: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a2e',
          600: '#16213e',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-mesh': 'linear-gradient(135deg, hsl(207, 90%, 54%) 0%, hsl(271, 76%, 53%) 50%, hsl(340, 82%, 52%) 100%)',
        'gradient-premium': 'linear-gradient(135deg, hsl(207, 90%, 20%) 0%, hsl(271, 76%, 15%) 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        'bounce-slow': 'bounce 2s infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'fade-in': 'fadeIn 0.6s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%': { opacity: '0.8', filter: 'brightness(1.2)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(30, 136, 229, 0.3)',
        'glow': '0 0 20px rgba(30, 136, 229, 0.4)',
        'glow-lg': '0 0 30px rgba(30, 136, 229, 0.5)',
        'glow-accent': '0 0 20px rgba(76, 175, 80, 0.4)',
        'glow-secondary': '0 0 20px rgba(255, 87, 34, 0.4)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'glass-lg': '0 16px 48px 0 rgba(31, 38, 135, 0.5)',
      },
    },
  },
  plugins: [],
}
