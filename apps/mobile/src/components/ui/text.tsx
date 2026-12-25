import { cva } from 'class-variance-authority'
import * as React from 'react'
import { Text as RNText } from 'react-native'
import type { VariantProps } from 'class-variance-authority'
import type { Role } from 'react-native'
import { cn } from '@/lib/utils'

// The design's type scale, in Manrope. A size class carries no line height, so
// the font's own is used, as in the design.
const textVariants = cva('font-normal text-[15px] text-foreground', {
  variants: {
    variant: {
      default: '',
      /** A screen's title. */
      h1: 'font-bold text-[26px] tracking-[-0.5px]',
      /** A section's or a sheet's title. */
      h2: 'font-bold text-[19px]',
      /** A line of help. */
      muted: 'text-[14px] text-muted-foreground',
      /** The small print under a name or a figure. */
      caption: 'text-[13px] text-muted-foreground',
      /** A small bold label over a figure or a control. */
      label: 'font-semibold text-[13px] text-muted-foreground',
    },
  },
  defaultVariants: { variant: 'default' },
})

type TextVariants = VariantProps<typeof textVariants>

const ROLE: Partial<Record<NonNullable<TextVariants['variant']>, Role>> = {
  h1: 'heading',
  h2: 'heading',
}

/** How a control (Button, Chip) styles the Text inside it. */
const TextClassContext = React.createContext<string | undefined>(undefined)

function Text({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof RNText> & TextVariants) {
  const textClass = React.useContext(TextClassContext)
  return (
    <RNText
      className={cn(textVariants({ variant }), textClass, className)}
      role={variant ? ROLE[variant] : undefined}
      {...props}
    />
  )
}

export { Text, TextClassContext }
