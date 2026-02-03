import { getLibraryItems, moveToFolder } from '@/lib/dal/playlist.action'
import {
  draggable,
  dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

type DraggableItem = {
  id: string
  type: 'playlist' | 'folder'
  title: string
  parentId?: string | null
}

function isDescendantOf(
  targetId: string | null,
  folderId: string,
  allItems: Array<{ id: string; parentId: string | null }>
): boolean {
  if (!targetId) return false

  const targetItem = allItems.find(item => item.id === targetId)
  if (!targetItem) return false

  if (targetItem.parentId === folderId) return true

  if (targetItem.parentId) {
    return isDescendantOf(targetItem.parentId, folderId, allItems)
  }

  return false
}

export function useDraggableItem(item: DraggableItem) {
  const ref = useRef<HTMLElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    return draggable({
      element,
      getInitialData: () => item,
      onDragStart: () => setIsDragging(true),
      onDrop: () => setIsDragging(false),
    })
  }, [item])

  return { ref, isDragging }
}

export function useDropTarget(
  targetId: string | null,
  targetType: 'folder' | 'root',
  targetName: string = 'folder',
) {
  const ref = useRef<HTMLElement>(null)
  const [isOver, setIsOver] = useState(false)
  const queryClient = useQueryClient()

  // Get all library items to check for circular references
  const { data: allItems = [] } = useQuery<Array<{ id: string; parentId: string | null }>>({
    queryKey: ['spotify', 'library'],
    queryFn: getLibraryItems,
    select: (data: any) => data.map((item: any) => ({ id: item.id, parentId: item.parentId })),
  })

  useEffect(() => {
    const element = ref.current
    if (!element) return

    return dropTargetForElements({
      element,
      getData: () => ({ id: targetId, type: targetType }),
      canDrop: ({ source }) => {
        const draggedItem = source.data as DraggableItem

        if (draggedItem.id === targetId) return false

        if (draggedItem.parentId === targetId) return false

        if (draggedItem.type === 'folder' && targetId) {
          if (isDescendantOf(targetId, draggedItem.id, allItems)) {
            return false
          }
        }

        return true
      },
      onDragEnter: () => setIsOver(true),
      onDragLeave: () => setIsOver(false),
      onDrop: async ({ source, location }) => {
        setIsOver(false)
        const draggedItem = source.data as DraggableItem
        const dropTargets = location.current.dropTargets
        const currentTargetIndex = dropTargets.findIndex(
          (target) => target.element === ref.current
        )

        if (currentTargetIndex !== 0) {
          return
        }

        try {
          await moveToFolder(draggedItem.id, draggedItem.type, targetId)

          queryClient.invalidateQueries({
            queryKey: ['spotify', 'library'],
          })
          queryClient.invalidateQueries({ queryKey: ['spotify', 'folders'] })

          toast.success(`Moved "${draggedItem.title}" to ${targetName}`)
        } catch (error) {
          console.error('Drop error:', error)
          toast.error('Failed to move item')
        }
      },
    })
  }, [targetId, targetType, targetName, queryClient])

  return { ref, isOver }
}
