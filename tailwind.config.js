/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        unnoba: {
          navy: '#0B1F3A',
          sky: '#38BDF8',
          bg: '#0F172A',
          card: '#1E293B',
          text: '#F8FAFC',
        },
      },
    },
  },
  plugins: [],
};
