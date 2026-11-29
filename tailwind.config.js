/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        drishti: {
          navy: {
            950: '#070D1B',
            900: '#101827',
            850: '#0F172A',
            800: '#152445',
            700: '#1E3563',
            600: '#2C4C87',
          },
          bg: '#F4F7FB',
          card: '#FFFFFF',
          border: '#E2E8F0',
          blue: {
            DEFAULT: '#0284C7',
            light: '#38BDF8',
            dark: '#0369A1',
            hover: '#0EA5E9'
          },
          cyan: {
            DEFAULT: '#0EA5E9',
            light: '#67E8F9',
            surface: '#ECFEFF'
          },
          orange: {
            DEFAULT: '#F97316',
            amber: '#F59E0B',
            light: '#FFEDD5'
          },
          red: {
            DEFAULT: '#EF4444',
            dark: '#DC2626',
            light: '#FEE2E2'
          },
          slate: {
            50: '#F8FAFC',
            100: '#F1F5F9',
            200: '#E2E8F0',
            300: '#CBD5E1',
            400: '#94A3B8',
            500: '#64748B',
            600: '#475569',
            700: '#334155',
            800: '#1E293B',
            900: '#0F172A',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'monospace']
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)',
        'card-hover': '0 4px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)',
        'command': '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
        'command-md': '0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)',
        'command-lg': '0 10px 20px -3px rgba(15, 23, 42, 0.09), 0 4px 6px -4px rgba(15, 23, 42, 0.04)',
        'glow-cyan': '0 0 18px -2px rgba(14, 165, 233, 0.35)',
        'glow-blue': '0 0 18px -2px rgba(2, 132, 199, 0.35)',
      }
    },
  },
  plugins: [],
}
