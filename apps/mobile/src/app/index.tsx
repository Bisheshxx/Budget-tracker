import { StyleSheet, Text, View } from 'react-native'

// Placeholder until the first slice (sign in, transaction list, quick add)
// lands; styling moves to NativeWind and @budget/tokens. See docs/adr/0016.
export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Budget</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600' },
})
