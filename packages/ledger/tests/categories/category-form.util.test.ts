import { describe, expect, it } from 'vitest'
import {
  categoryNameExists,
  categoryToFormValues,
} from '#/categories/category-form.util.ts'
import type { Category } from '@budget/domain/types/category.type'

const pets: Category = {
  id: 'pets',
  householdId: 'house-1',
  name: 'Pets',
  colorHex: '#378ADD',
  icon: 'cat',
  isSystem: false,
  isDefault: false,
  createdAt: '2026-01-01T00:00:00Z',
}

describe('categoryToFormValues', () => {
  it('starts from the category being edited', () => {
    expect(categoryToFormValues(pets)).toEqual({
      name: 'Pets',
      colorHex: '#378ADD',
      icon: 'cat',
    })
  })

  it('falls back to the default icon for one it does not know', () => {
    expect(categoryToFormValues({ ...pets, icon: 'gone' }).icon).toBe('home')
    expect(categoryToFormValues().name).toBe('')
  })
})

describe('categoryNameExists', () => {
  it('ignores case and space, and the category itself', () => {
    expect(categoryNameExists([pets], undefined, ' pets ')).toBe(true)
    expect(categoryNameExists([pets], pets, 'Pets')).toBe(false)
    expect(categoryNameExists([pets], undefined, 'Rent')).toBe(false)
  })
})
