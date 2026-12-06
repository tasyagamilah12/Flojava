import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary:   '#1B3B2B',
        secondary: '#8C6239',
        bg:        '#FDFBF7',
        'text-dark': '#2B2B2B',
        border:    '#E6DFD3',
        caramel:   '#C67B3A',
        espresso:  '#1C1008',
        cream:     '#F7F3EE',
        steam:     '#E8DDD3',
        muted:     '#8A7668',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans:  ['DM Sans', 'system-ui', 'sans-serif'],
        mono:  ['DM Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
export default config
