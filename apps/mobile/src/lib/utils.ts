import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Compose class names, letting later Tailwind classes win (as on the web). */
export function cn(...inputs: Array<ClassValue>) {
  return twMerge(clsx(inputs))
}
