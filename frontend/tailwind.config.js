export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1B2430',
        slate2: '#5B6776',
        canvas: '#F6F5EF',
        line: '#E1E3DD',
        brand: {
          50: '#E6F4F2',
          100: '#C5E6E1',
          600: '#0F766E',
          700: '#0B5F59',
          800: '#094A46',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
