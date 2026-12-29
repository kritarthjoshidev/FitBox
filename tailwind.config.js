/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F0',
        'ivory-deep': '#F2ECE0',
        terracotta: '#C85A32',
        'terracotta-dark': '#A64522',
        espresso: '#1F1A17',
        'espresso-soft': '#2E2622',
        gold: '#D4A359',
        'gold-soft': '#E5C690',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        tactile: '0 18px 45px -18px rgba(31, 26, 23, 0.22)',
        ticket: '0 8px 24px -10px rgba(31, 26, 23, 0.18)',
        card: '0 24px 60px -24px rgba(31, 26, 23, 0.18)',
      },
    },
  },
  plugins: [],
};
