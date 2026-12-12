tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'sans-serif'],
        mono: ['"Cascadia Mono"', 'monospace'],
      },
      colors: {
        light: {
          bg: '#F5F6F8',
          surface: '#FFFFFF',
          surfaceAlt: '#EDEFF3',
          border: '#E1E4EA',
          text: '#1B1E24',
          textMuted: '#6B7280',
          accent: '#4C6FFF',
          accentHover: '#3D5BE0',
          danger: '#D6493D',
          success: '#2E9E6E',
          ghostHover: '#EAEBEF',
        },
        dark: {
          bg: '#121317',
          surface: '#191B20',
          surfaceAlt: '#20232A',
          border: '#2A2E37',
          text: '#E8E9EC',
          textMuted: '#8A8F9A',
          accent: '#5D7CFF',
          accentHover: '#6F8CFF',
          danger: '#E1685A',
          success: '#4FB88A',
          ghostHover: '#262A32',
        },
      },
    },
  },
}
