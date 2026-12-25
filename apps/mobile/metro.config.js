// Expo's default config already understands the pnpm workspace; NativeWind
// adds the Tailwind build of global.css.
const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')

module.exports = withNativeWind(getDefaultConfig(__dirname), {
  input: './src/global.css',
  // 1rem = 16, as in the design; NativeWind's own default on phones is 14,
  // which draws every spacing and size class an eighth smaller.
  inlineRem: 16,
})
