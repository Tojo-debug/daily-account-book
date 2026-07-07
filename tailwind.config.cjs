/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {}
  },
  plugins: [],
  // 确保和 Ant Design 不冲突
  corePlugins: {
    preflight: false
  }
}
