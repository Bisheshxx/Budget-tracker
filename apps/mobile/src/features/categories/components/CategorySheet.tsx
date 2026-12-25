import { useDeleteCategory } from '@budget/ledger/categories/use-categories'
import type { Category } from '@budget/domain/types/category.type'
import { CategoryForm } from '@/features/categories/components/CategoryForm'
import { confirmAction } from '@/lib/dialogs'
import { showToast } from '@/lib/toast-store'
import { DeleteButton } from '@/shared/components/DeleteButton'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'

/** Add a category, or edit or delete one. */
export function CategorySheet({
  open,
  onClose,
}: {
  /** 'new' adds one, a category opens it, null is closed. */
  open: 'new' | Category | null
  onClose: () => void
}) {
  const category = open === 'new' ? null : open
  const title = category ? 'Edit category' : 'New category'
  return (
    <Sheet open={open !== null} label={title} onClose={onClose}>
      <SheetHeader title={title} />
      <CategoryForm category={category ?? undefined} />
      {category ? <DeleteCategory category={category} /> : null}
    </Sheet>
  )
}

function DeleteCategory({ category }: { category: Category }) {
  const deleteCategory = useDeleteCategory()
  const close = useCloseSheet()

  const ask = () =>
    confirmAction({
      title: `Delete ${category.name}?`,
      description: 'Transactions in this category will move to Uncategorized.',
      confirm: 'Delete',
      failure: 'Could not delete the category',
      run: async () => {
        await deleteCategory.mutateAsync(category)
        showToast(`${category.name} deleted`)
        close()
      },
    })

  return (
    <DeleteButton
      label="Delete category"
      disabled={deleteCategory.isPending}
      onPress={ask}
    />
  )
}
