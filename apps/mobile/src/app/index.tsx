import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'

// Placeholder until the first slice (sign in, transaction list, quick add)
// lands: it shows the Graphite theme and the first Reusables components in
// light and dark. See .scratch/mobile/PROGRESS.md.
export default function HomeScreen() {
  return (
    <View className="flex-1 justify-center gap-6 bg-background p-6">
      <Text variant="h1">Budget</Text>
      <Card>
        <CardHeader>
          <CardTitle>This month</CardTitle>
          <CardDescription>Theme preview</CardDescription>
        </CardHeader>
        <CardContent className="gap-4">
          <View className="flex-row gap-2">
            <View className="rounded-md bg-income-bg px-2 py-1">
              <Text className="text-income">+ income</Text>
            </View>
            <View className="rounded-md bg-expense-bg px-2 py-1">
              <Text className="text-expense">− spent</Text>
            </View>
          </View>
          <View className="gap-2">
            <Label nativeID="note">Note</Label>
            <Input aria-labelledby="note" placeholder="Coffee" />
          </View>
          <Button>
            <Text>Add</Text>
          </Button>
          <Button variant="link">
            <Text>See all</Text>
          </Button>
        </CardContent>
      </Card>
    </View>
  )
}
