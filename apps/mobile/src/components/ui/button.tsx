import { cva } from 'class-variance-authority'
import { Pressable } from 'react-native'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { TextClassContext } from '@/components/ui/text'
import { useShadows } from '@/lib/use-shadows'
import { cn } from '@/lib/utils'

// The design's buttons (ADR 0017): near-black for the main action, a hairline
// outline for the next one, small raised pills and circles in headers.
const buttonVariants = cva(
  'shrink-0 flex-row items-center justify-center rounded-full active:opacity-70',
  {
    variants: {
      variant: {
        default: 'h-[52px] gap-2 bg-ink px-6',
        outline: 'h-[52px] gap-2 border border-border bg-card px-6',
        /** Raised, in a header. */
        pill: 'h-11 gap-1.5 bg-card px-3.5',
        /** A small hairline button beside a section's title. */
        ghost: 'h-8 border border-border px-3',
        link: 'h-11 self-center px-2',
        /** A raised circle holding one icon. */
        round: 'h-11 w-11 bg-card',
        /** The same circle on a sheet, where nothing is raised. */
        roundFlat: 'h-11 w-11 bg-muted',
        roundInk: 'h-11 w-11 bg-ink',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const buttonTextVariants = cva('', {
  variants: {
    variant: {
      default: 'font-bold text-[15px] text-ink-foreground',
      outline: 'font-semibold text-[15px]',
      pill: 'font-semibold text-[14px]',
      ghost: 'font-semibold text-[13px] text-muted-foreground',
      link: 'font-bold text-[14px] text-primary',
      round: '',
      roundFlat: '',
      roundInk: '',
    },
  },
  defaultVariants: { variant: 'default' },
})

type Variant = NonNullable<VariantProps<typeof buttonVariants>['variant']>

const RAISED: readonly Variant[] = ['pill', 'round', 'roundInk']

type ButtonProps = Omit<ComponentProps<typeof Pressable>, 'style'> & {
  variant?: Variant
}

function Button({ className, variant = 'default', ...props }: ButtonProps) {
  const shadows = useShadows()
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant })}>
      <Pressable
        role="button"
        className={cn(
          buttonVariants({ variant }),
          props.disabled && 'opacity-50',
          className,
        )}
        style={RAISED.includes(variant) ? shadows.card : undefined}
        {...props}
      />
    </TextClassContext.Provider>
  )
}

export { Button }
