/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Custom brand colors
        neon: {
          cyan: '#00f5ff',
          pink: '#ff10f0',
          green: '#39ff14',
          purple: '#bf00ff',
          orange: '#ff8c00',
        },
        // Dark theme colors
        dark: {
          bg: '#0a0a0a',
          surface: '#111111',
          'surface-elevated': '#1a1a1a',
          border: '#2a2a2a',
          'border-subtle': '#1a1a1a',
        },
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgb(0 245 255 / 0.3), 0 0 40px rgb(0 245 255 / 0.1)',
        'neon-pink': '0 0 20px rgb(255 16 240 / 0.3), 0 0 40px rgb(255 16 240 / 0.1)',
        'neon-green': '0 0 20px rgb(57 255 20 / 0.3), 0 0 40px rgb(57 255 20 / 0.1)',
        'neon-purple': '0 0 20px rgb(191 0 255 / 0.3), 0 0 40px rgb(191 0 255 / 0.1)',
      },
      borderRadius: {
        'organic': '0.75rem 0.5rem 1rem 0.5rem',
        'organic-lg': '1rem 0.75rem 1.25rem 0.75rem',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 20px rgb(0 245 255 / 0.3)' },
          '100%': { boxShadow: '0 0 30px rgb(0 245 255 / 0.6)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
