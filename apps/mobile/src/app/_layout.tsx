import '../global.css'

import { AuthProvider, useAuth } from '@budget/ledger/auth/auth-context'
import { ServicesProvider } from '@budget/ledger/services-context'
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular'
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold'
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold'
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold'
import { QueryClientProvider } from '@tanstack/react-query'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useColorScheme } from 'nativewind'
import { useEffect } from 'react'
import type { ErrorBoundaryProps } from 'expo-router'
import { oauthRedirectUrl, services } from '@/composition'
import { applyStoredAppearance } from '@/lib/appearance'
import { queryClient } from '@/lib/query-client'
import { themeColors } from '@/lib/theme'
import { ErrorScreen } from '@/shared/components/ErrorState'
import { ToastHost } from '@/shared/components/ToastHost'

// Keep the splash screen up until the stored session has been resolved, so a
// signed-in user never sees the sign-in screen flash by, and the font is in.
void SplashScreen.preventAutoHideAsync()

// One family per weight: Android can't pick a weight out of a single one. The
// Tailwind config names these for font-normal, font-bold and the rest.
const FONTS = {
  Manrope_400Regular,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
}

// Before the first render, so the app never flashes the other scheme.
applyStoredAppearance(services.preferences)

/** A screen that crashed while drawing; Expo Router shows this instead. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <ErrorScreen onRetry={() => void retry()} />
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ServicesProvider services={services}>
        <AuthProvider oauthRedirectUrl={oauthRedirectUrl}>
          <RootNavigator />
          <ToastHost />
        </AuthProvider>
      </ServicesProvider>
    </QueryClientProvider>
  )
}

// Signed out, only sign-in exists; signed in, only the app. Expo Router
// redirects between them when the session changes.
function RootNavigator() {
  const { session, loading } = useAuth()
  const { colorScheme } = useColorScheme()
  const colors = themeColors(colorScheme)
  // A font that fails to load leaves the phone's own, not a blank app.
  const [fontsLoaded, fontError] = useFonts(FONTS)
  const ready = !loading && (fontsLoaded || fontError !== null)

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync()
  }, [ready])

  if (!ready) return null

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
          <Stack.Screen name="forgot-password" />
        </Stack.Protected>
      </Stack>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </>
  )
}
