import {
  Banknote,
  BookOpen,
  Briefcase,
  Bus,
  Car,
  Cat,
  Coffee,
  Dumbbell,
  Gift,
  Heart,
  House,
  Music,
  PiggyBank,
  Plane,
  ShoppingCart,
  Smartphone,
  Stethoscope,
  Tag,
  Tv,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react-native'
import { isCategoryIconName } from '@budget/domain/constants/categories.constant'
import { useColorScheme } from 'nativewind'
import { View } from 'react-native'
import type { LucideIcon } from 'lucide-react-native'
import type { CategoryIconName } from '@budget/domain/constants/categories.constant'
import type { Category } from '@budget/domain/types/category.type'
import { categoryColor, themeColors } from '@/lib/theme'

// The icons a category may use, typed against the shared list so the phone,
// the web and the stored names can't drift.
const ICONS: Record<CategoryIconName, LucideIcon> = {
  home: House,
  utensils: Utensils,
  'shopping-cart': ShoppingCart,
  coffee: Coffee,
  car: Car,
  bus: Bus,
  plane: Plane,
  cat: Cat,
  heart: Heart,
  stethoscope: Stethoscope,
  dumbbell: Dumbbell,
  tv: Tv,
  music: Music,
  'book-open': BookOpen,
  gift: Gift,
  briefcase: Briefcase,
  banknote: Banknote,
  'piggy-bank': PiggyBank,
  wallet: Wallet,
  zap: Zap,
  wifi: Wifi,
  smartphone: Smartphone,
  wrench: Wrench,
  tag: Tag,
}

/** A category's icon; the tag for none, or one this app doesn't know. */
export function CategoryIcon({
  name,
  size = 18,
  color,
}: {
  name: string | null | undefined
  size?: number
  color: string
}) {
  const Icon = isCategoryIconName(name) ? ICONS[name] : Tag
  return <Icon size={size} color={color} />
}

/** The icon on a circle of the category's colour. */
export function CategoryAvatar({
  category,
  size = 44,
}: {
  category: Pick<Category, 'colorHex' | 'icon'> | null
  size?: number
}) {
  const { colorScheme } = useColorScheme()
  const colors = themeColors(colorScheme)
  const fill =
    categoryColor(category?.colorHex, colorScheme) ?? colors['category-gray']
  return (
    <View
      className="items-center justify-center rounded-full"
      style={{ width: size, height: size, backgroundColor: fill }}
    >
      {/* Card is white in light mode and near-black in dark, where the
          category colours are light, so the icon keeps its contrast. */}
      <CategoryIcon
        name={category?.icon}
        size={Math.round(size * 0.45)}
        color={colors.card}
      />
    </View>
  )
}
