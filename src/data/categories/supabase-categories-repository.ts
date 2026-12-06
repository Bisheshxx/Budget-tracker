import { z } from 'zod'
import { supabase } from '#/lib/supabase'
import type { Database } from '#/lib/database.types'
import type {
  Category,
  CategoryCreate,
  CategoryPageRequest,
  CategoryUpdate,
} from '#/shared/types/category.type'
import type { Page } from '#/shared/types/page.type'
import { toDataError } from '#/data/supabase-error'
import { decodeCursor, toPage } from '#/data/supabase-cursor'
import { currentProfileId } from '#/data/supabase-session'
import type { ICategoryRepository } from './ICategoryRepository'

type CategoryRow = Database['public']['Tables']['categories']['Row']

// Map the snake_case DB row to the camelCase domain type so the rest of the app
// never sees the storage shape (mirrors SupabaseProfileRepository's toUserProfile).
function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    householdId: row.household_id,
    name: row.name,
    colorHex: row.color_hex,
    icon: row.icon,
    isSystem: row.is_system,
    isDefault: row.is_default,
    createdAt: row.created_at,
  }
}

// The keyset a cursor carries, validated before it is interpolated into a
// PostgREST filter so a tampered cursor can't inject filter syntax.
const keysetSchema = z.object({
  createdAt: z.iso.datetime({ offset: true }),
  id: z.uuid(),
})

export class SupabaseCategoryRepository implements ICategoryRepository {
  async listAvailable(householdId: string): Promise<Category[]> {
    // Validate before interpolating into the PostgREST `.or` filter string so a
    // malformed id can't inject filter syntax (comma/paren) into the query.
    const safeHouseholdId = z.string().uuid().parse(householdId)
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .or(`household_id.is.null,household_id.eq.${safeHouseholdId}`)
      .order('name', { ascending: true })
    if (error) throw toDataError(error)
    return data.map(toCategory)
  }

  async listAvailablePage(
    householdId: string,
    request: CategoryPageRequest,
  ): Promise<Page<Category>> {
    const safeHouseholdId = z.string().uuid().parse(householdId)
    let query = supabase
      .from('categories')
      .select('*')
      .or(`household_id.is.null,household_id.eq.${safeHouseholdId}`)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(request.limit)

    if (request.cursor) {
      const after = decodeCursor(request.cursor, keysetSchema)
      query = query.or(
        `created_at.lt.${after.createdAt},and(created_at.eq.${after.createdAt},id.lt.${after.id})`,
      )
    }

    const { data, error } = await query
    if (error) throw toDataError(error)
    return toPage(data.map(toCategory), request.limit, (last) => ({
      createdAt: last.createdAt,
      id: last.id,
    }))
  }

  async create(input: CategoryCreate): Promise<Category> {
    const dbInsert: Database['public']['Tables']['categories']['Insert'] = {
      household_id: input.householdId,
      // Supabase's expand-phase schema still needs the owner column.
      user_id: await currentProfileId(),
      name: input.name,
      color_hex: input.colorHex,
      icon: input.icon,
      is_system: false,
    }
    const { data, error } = await supabase
      .from('categories')
      .insert(dbInsert)
      .select('*')
      .single()
    if (error) throw toDataError(error)
    return toCategory(data)
  }

  async update(categoryId: string, input: CategoryUpdate): Promise<Category> {
    const safeId = z.string().uuid().parse(categoryId)
    const dbUpdate: Database['public']['Tables']['categories']['Update'] = {
      name: input.name,
      color_hex: input.colorHex,
      icon: input.icon,
    }
    const { data, error } = await supabase
      .from('categories')
      .update(dbUpdate)
      .eq('id', safeId)
      .select('*')
      .single()
    if (error) throw toDataError(error)
    return toCategory(data)
  }

  async delete(categoryId: string): Promise<void> {
    // Validate before filtering so a malformed id can't slip into the query.
    const safeId = z.string().uuid().parse(categoryId)
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', safeId)
    if (error) throw toDataError(error)
  }
}
