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
import type { LucideIcon } from 'lucide-react-native'
import type { CategoryIconName } from '@budget/domain/constants/categories.constant'
import type { Category } from '@budget/domain/types/category.type'
import { categoryColor, themeColors } from '@/lib/theme'
import { IconCircle } from '@/shared/components/IconCircle'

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
  size = 20,
  color,
}: {
  name: string | null | undefined
  size?: number
  color: string
}) {
  const LucideComponent = isCategoryIconName(name) ? ICONS[name] : Tag
  return <LucideComponent size={size} color={color} strokeWidth={1.8} />
}

/** A category's icon on the grey circle, `colored` where the colour matters. */
export function CategoryAvatar({
  category,
  colored = false,
  size = 44,
}: {
  category: Pick<Category, 'colorHex' | 'icon'> | null
  colored?: boolean
  size?: 44 | 56 | 64
}) {
  const { colorScheme } = useColorScheme()
  const colors = themeColors(colorScheme)
  const color = colored
    ? (categoryColor(category?.colorHex, colorScheme) ??
      colors['category-gray'])
    : colors.foreground
  return (
    <IconCircle className={SIZE_CLASS[size].circle}>
      <CategoryIcon
        name={category?.icon}
        size={SIZE_CLASS[size].icon}
        color={color}
      />
    </IconCircle>
  )
}

const SIZE_CLASS = {
  44: { circle: '', icon: 20 },
  56: { circle: 'h-14 w-14', icon: 24 },
  64: { circle: 'h-16 w-16', icon: 28 },
} as const
