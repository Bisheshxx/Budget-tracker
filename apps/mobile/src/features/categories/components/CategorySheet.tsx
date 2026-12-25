import { useDeleteCategory } from '@budget/ledger/categories/use-categories'
import type { Category } from '@budget/domain/types/category.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CategoryForm } from '@/features/categories/components/CategoryForm'
import { confirmAction } from '@/lib/dialogs'
import { Sheet } from '@/shared/components/Sheet'

/** Add a category, or edit or delete one. */
export function CategorySheet({
  open,
  onClose,
}: {
  /** 'new' adds one, a category opens it, null is closed. */
  open: 'new' | Category | null
  onClose: () => void
}) {
  const isEdit = open !== null && open !== 'new'
  return (
    <Sheet
      open={open !== null}
      title={isEdit ? 'Edit category' : 'New category'}
      onClose={onClose}
    >
      {open === 'new' ? <CategoryForm onDone={onClose} /> : null}
      {isEdit ? <EditCategory category={open} onDone={onClose} /> : null}
    </Sheet>
  )
}

function EditCategory({
  category,
  onDone,
}: {
  category: Category
  onDone: () => void
}) {
  const deleteCategory = useDeleteCategory()

  const askDelete = () =>
    confirmAction({
      title: `Delete ${category.name}?`,
      description: 'Transactions in this category will move to Uncategorized.',
      confirm: 'Delete',
      failure: 'Could not delete the category',
      run: async () => {
        await deleteCategory.mutateAsync(category)
        onDone()
      },
    })

  return (
    <>
      <CategoryForm category={category} onDone={onDone} />
      <Button variant="ghost" onPress={askDelete}>
        <Text className="text-destructive">Delete category</Text>
      </Button>
    </>
  )
}
