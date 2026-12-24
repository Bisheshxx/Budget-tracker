// Expo's default config already understands the pnpm workspace; NativeWind
// adds the Tailwind build of global.css.
const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')

module.exports = withNativeWind(getDefaultConfig(__dirname), {
  input: './src/global.css',
})
