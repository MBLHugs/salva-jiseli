/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Lora', 'Georgia', 'serif'],
      },
      colors: {
        cream: '#FAF8F5',
        sage: '#DCE5DF',
        leaf: '#3A5A40',
        'leaf-dark': '#4A6B53',
        lily: '#D48C94',
        pollen: '#D9A05B',
        charcoal: '#2B302C',
      },
      boxShadow: {
        botanical: '0 4px 20px -4px rgba(58, 90, 64, 0.06)',
      },
    },
  },
  plugins: [],
};
