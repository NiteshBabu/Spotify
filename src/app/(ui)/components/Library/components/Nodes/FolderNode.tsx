import { useDraggableItem, useDropTarget } from '@/hooks/useDragAndDrop'
import { LibraryFolderItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { formatDistanceToNow } from 'date-fns'
import { FolderIcon } from 'lucide-react'

interface FolderNodeProps {
  node: LibraryFolderItem
}

export default function FolderNode({ node }: FolderNodeProps) {
  const { mode, openFolder } = useLibraryStore()
  const { libraryMode } = useLayoutStore()

  const { ref: dragRef, isDragging } = useDraggableItem({
    id: node.id,
    type: 'folder',
    title: node.title,
    parentId: node.parentId,
  })

  const { ref: dropRef, isOver } = useDropTarget(node.id, 'folder', node.title)

  const handleClick = (e: React.MouseEvent) => {
    // Don't open folder if it was just dragged
    if (isDragging) {
      e.preventDefault()
      return
    }
    openFolder(node.id, node.title)
  }

  const setRefs = (element: HTMLDivElement | null) => {
    ; (dragRef as React.RefObject<HTMLDivElement | null>).current = element
      ; (dropRef as React.RefObject<HTMLDivElement | null>).current = element
  }

  if (['grid', 'grid-compact'].includes(mode))
    return <FolderNodeGrid node={node} />

  if (mode === 'compact') return <FolderNodeCompact node={node} />

  return (
    <div
      ref={setRefs}
      onClick={handleClick}
      className={cn(
        'grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded group hover:bg-subtle cursor-pointer duration-300',
        isDragging && 'opacity-50',
        isOver && 'bg-spotify/20 ring-2 ring-spotify ring-inset',
      )}>
      <div className='flex gap-3 items-center'>
        <div className='relative grid place-content-center shrink-0 w-12 h-12 rounded'>
          {node.image ? (
            <img
              src={node.image}
              alt={node.title}
              className='rounded object-cover'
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

const FolderNodeGrid = ({ node }: { node: LibraryFolderItem }) => {
  const { mode } = useLibraryStore()
  const { openFolder } = useLibraryStore()

  const { ref: dragRef, isDragging } = useDraggableItem({
    id: node.id,
    type: 'folder',
    title: node.title,
    parentId: node.parentId,
  })

  const { ref: dropRef, isOver } = useDropTarget(node.id, 'folder', node.title)

  const handleClick = (e: React.MouseEvent) => {
    if (isDragging) {
      e.preventDefault()
      return
    }
    openFolder(node.id, node.title)
  }

  const setRefs = (element: HTMLDivElement | null) => {
    ; (dragRef as React.RefObject<HTMLDivElement | null>).current = element
      ; (dropRef as React.RefObject<HTMLDivElement | null>).current = element
  }

  return (
    <div
      ref={setRefs}
      onClick={handleClick}
      className={cn(
        'grid items-center gap-2 p-2 rounded-md group hover:bg-subtle cursor-pointer duration-300',
        isDragging && 'opacity-50',
        isOver && 'bg-spotify/20 ring-2 ring-spotify ring-inset',
      )}>
      <div className='relative aspect-square grid place-content-center bg-subtle-secondary/50 rounded-md'>
        {node.image ? (
          <img
            src={node.image}
            alt={node.title}
            className='rounded-md object-cover w-full h-full'
          />
        ) : (
          <FolderIcon className='text-spotify fill-spotify' size={48} />
        )}
      </div>
      {mode === 'grid' && (
        <div className='flex flex-col truncate'>
          <span className='font-medium text-white truncate'>{node.title}</span>
          <span className='text-neutral-400 text-xs truncate'>
            {node.subtitles?.[0].text}
          </span>
        </div>
      )}
    </div>
  )
}

const FolderNodeCompact = ({ node }: { node: LibraryFolderItem }) => {
  const { libraryMode } = useLayoutStore()
  const { openFolder } = useLibraryStore()

  const { ref: dragRef, isDragging } = useDraggableItem({
    id: node.id,
    type: 'folder',
    title: node.title,
    parentId: node.parentId,
  })

  const { ref: dropRef, isOver } = useDropTarget(node.id, 'folder', node.title)

  const handleClick = (e: React.MouseEvent) => {
    if (isDragging) {
      e.preventDefault()
      return
    }
    openFolder(node.id, node.title)
  }

  const setRefs = (element: HTMLDivElement | null) => {
    ; (dragRef as React.RefObject<HTMLDivElement | null>).current = element
      ; (dropRef as React.RefObject<HTMLDivElement | null>).current = element
  }

  return (
    <div
      ref={setRefs}
      onClick={handleClick}
      className={cn(
        'flex items-center justify-between gap-2 p-2 rounded-md group hover:bg-subtle cursor-pointer duration-300',
        isDragging && 'opacity-50',
        isOver && 'bg-spotify/20 ring-2 ring-spotify ring-inset',
      )}>
      <div className='flex gap-2 items-center truncate min-w-0'>
        <FolderIcon className='text-spotify fill-spotify shrink-0' size={20} />
        <p className='font-medium text-white truncate'>{node.title}</p>
        <span className='text-neutral-400 text-xs truncate'>•</span>
        <p className='text-neutral-400 text-xs truncate'>
          {node.subtitles?.[0].text}
        </p>
      </div>
      {libraryMode === 'expanded' && node.createdAt && (
        <p className='font-medium text-white truncate px-5 shrink-0'>
          {formatDistanceToNow(node.createdAt, {
            includeSeconds: true,
            addSuffix: true,
          })}
        </p>
      )}
    </div>
  )
}
