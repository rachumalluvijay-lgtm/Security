/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      colors: {
        // Soft Mint Green Pastel Canvas & Surface Mapping
        slate: {
          50: '#ffffff',
          100: '#132318',  // Deep forest charcoal title text (15:1 contrast)
          200: '#16281e',  // Deep primary text
          300: '#253c2c',  // High contrast body text
          400: '#47614f',  // Refined readable medium label text
          500: '#5a7763',  // Subtitle text
          600: '#47614f',  // Subtle text
          700: '#c2dcc8',  // Hover borders
          750: '#d8e8dc',  // Divider lines
          800: '#d8e8dc',  // Card and container borders
          850: '#edf5f0',  // Subtle elevated container / table header
          900: '#ffffff',  // Pure crisp white card surface
          950: '#f5f9f6'   // Fresh airy mint cream canvas
        },
        // Soft Human Pastel Shades
        pastel: {
          cream: '#f5f9f6',
          card: '#ffffff',
          surface: '#edf5f0',
          border: '#d8e8dc',
          mint: '#10b981',
          softBlue: '#38bdf8',
          lavender: '#8b5cf6',
          peach: '#f97316',
          pink: '#f43f5e'
        },
        cyber: {
          bg: '#f5f9f6',
          card: '#ffffff',
          border: '#d8e8dc',
          accent: '#10b981',
          danger: '#f43f5e',
          warning: '#f97316',
          success: '#10b981'
        }
      },
      boxShadow: {
        ambient: '0 8px 30px rgba(16, 185, 129, 0.05)',
        warm: '0 4px 20px -2px rgba(16, 185, 129, 0.06)',
        card: '0 1px 3px rgba(19, 35, 24, 0.04), 0 4px 12px -2px rgba(19, 35, 24, 0.05)',
        glow: '0 4px 14px 0 rgba(16, 185, 129, 0.25)',
        soft: '0 2px 10px rgba(19, 35, 24, 0.03)'
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem'
      }
    },
  },
  plugins: [],
}
