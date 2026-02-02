// Example: How to add drag & drop to FolderNode

import { useDragAndDrop } from '@/hooks/useDragAndDrop'
import { LibraryFolderItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { formatDistanceToNow } from 'date-fns'
import { FolderIcon } from 'lucide-react'

interface FolderNodeProps {
  node: LibraryFolderItem
}

export default function FolderNodeWithDragDrop({ node }: FolderNodeProps) {
  const { mode, openFolder } = useLibraryStore()
  const { libraryMode } = useLayoutStore()

  const {
    draggedItem,
    dropTarget,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  } = useDragAndDrop()

  const handleClick = (e: React.MouseEvent) => {
    // if (e.button === 0) {
    //   openFolder(node.id, node.title)
    // }
  }

  const isDragging = draggedItem?.id === node.id
  const isDropTarget = dropTarget === node.id
  const canDrop = draggedItem && draggedItem.id !== node.id

  if (['grid', 'grid-compact'].includes(mode))
    return <FolderNodeGrid node={node} />

  if (mode === 'compact') return <FolderNodeCompact node={node} />

  return (
    <div
      // Make it draggable
      draggable
      onDragStart={handleDragStart({
        id: node.id,
        type: 'folder',
        title: node.title,
        parentId: node.parentId,
      })}
      onDragEnd={handleDragEnd}
      // Make it a drop target
      onDragOver={handleDragOver(node.id)}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop({ id: node.id, name: node.title })}
      onMouseDown={handleClick}
      className={cn(
        'grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300',
        // Visual feedback
        isDragging && 'opacity-50 cursor-grabbing',
        isDropTarget && canDrop && 'bg-spotify/20 border-2 border-spotify border-dashed',
        !canDrop && isDropTarget && 'cursor-not-allowed'
      )}>
      <div className='flex gap-3 items-center'>
        <div className='relative grid place-content-center shrink-0 w-12 h-12 rounded-md'>
          {node.image ? (
            <img
              src={node.image}
              alt={node.title}
              className='rounded-sm object-cover'
            />
          ) : (
            <FolderIcon className='text-spotify fill-spotify' size={32} />
          )}
        </div>
        <div className='grid'>
          <span className='font-medium text-base text-white truncate'>
            {node.title}
          </span>
          <span className='text-white opacity-60 text-sm truncate'>
            {node.subtitles?.[0].text}
          </span>
        </div>
      </div>
      {libraryMode === 'expanded' && node.createdAt && (
        <p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
          {formatDistanceToNow(node.createdAt, {
            includeSeconds: true,
            addSuffix: true,
          })}
        </p>
      )}
      {libraryMode === 'expanded' && node.updatedAt && (
        <p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
          {formatDistanceToNow(node.updatedAt, {
            includeSeconds: true,
            addSuffix: true,
          })}
        </p>
      )}
    </div>
  )
}

// Similar implementations for FolderNodeGrid and FolderNodeCompact...
const FolderNodeGrid = ({ node }: { node: LibraryFolderItem }) => {
  // ... add drag & drop handlers
  return <div>Grid View with DnD</div>
}

const FolderNodeCompact = ({ node }: { node: LibraryFolderItem }) => {
  // ... add drag & drop handlers
  return <div>Compact View with DnD</div>
}
