import { Button } from '@/components/ui/button'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useRenameFolder } from '@/hooks/mutations/playlists'
import {
  deleteFolder,
  moveToFolder,
} from '@/lib/dal/playlist.action'
import { LibraryFolderItem } from '@/lib/parseSpotifyItems'
import { buildFolderTree, cn, FolderTree } from '@/lib/utils'
import { useQueryClient } from '@tanstack/react-query'
import {
  EditIcon,
  FolderIcon,
  FolderInputIcon,
  MoveIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CreateFolderPopup } from '../CreateFolderPopup'

interface FolderNodeContextMenuProps {
  item: LibraryFolderItem
  children: React.ReactNode
  availableFolders?: LibraryFolderItem[]
}

interface MenuItem {
  label: string
  icon: React.ReactNode
  onClick?: () => void
  type?: 'separator' | 'submenu'
  submenuItems?: Array<{
    label: string
    icon: React.ReactNode
    onClick: () => void
  }>
}

export default function FolderNodeContextMenu({
  item,
  children,
  availableFolders = [],
}: FolderNodeContextMenuProps) {
  const queryClient = useQueryClient()
  const renameMutation = useRenameFolder()
  const [isRenaming, setIsRenaming] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [newName, setNewName] = useState(item.title)
  const [folderSearchQuery, setFolderSearchQuery] = useState('')
  const [targetParentId, setTargetParentId] = useState<string | null>(null)
  const createFolderTriggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isRenaming) {
      setNewName(item.title)
    }
  }, [isRenaming, item.title])

  const handleDelete = async () => {
    await deleteFolder(item.id)
    queryClient.invalidateQueries({ queryKey: ['spotify', 'library'] })
    queryClient.invalidateQueries({ queryKey: ['spotify', 'folders'] })
  }

  const handleRename = () => {
    if (newName && newName !== item.title) {
      renameMutation.mutate({ id: item.id, name: newName })
    }
    setIsRenaming(false)
  }

  const handleMoveToFolder = async (targetFolderId: string | null) => {
    if (targetFolderId === item.id) return
    await moveToFolder(item.id, 'folder', targetFolderId)
    queryClient.invalidateQueries({ queryKey: ['spotify', 'library'] })
    queryClient.invalidateQueries({ queryKey: ['spotify', 'folders'] })
  }

  const openCreateFolderDialog = (parentId: string | null) => {
    setTargetParentId(parentId)
    createFolderTriggerRef.current?.click()
  }

  const folderTree = useMemo(() => {
    const filtered = availableFolders.filter((f) => f.id !== item.id)
    const tree = buildFolderTree(filtered)
    return tree
  }, [availableFolders, item.id])

  const filteredFolderTree = useMemo(() => {
    if (!folderSearchQuery.trim()) return folderTree

    const filterTree = (folders: FolderTree[]): FolderTree[] => {
      return folders.reduce((acc, folder) => {
        const matchesSearch = folder.title.toLowerCase().includes(folderSearchQuery.toLowerCase())
        const filteredChildren = filterTree(folder.children)

        if (matchesSearch || filteredChildren.length > 0) {
          acc.push({
            ...folder,
            children: filteredChildren,
          })
        }
        return acc
      }, [] as FolderTree[])
    }

    return filterTree(folderTree)
  }, [folderTree, folderSearchQuery])

  const renderFolderSubmenu = (folder: FolderTree): any => {
    if (folder.children.length > 0) {
      return {
        label: folder.title,
        icon: <FolderIcon className='h-4 w-4' />,
        type: 'submenu',
        onClick: () => handleMoveToFolder(folder.id),
        submenuItems: [
          {
            label: 'Create folder',
            icon: <PlusIcon className='h-4 w-4' />,
            onClick: () => openCreateFolderDialog(folder.id),
            isCreateButton: true,
          },
          ...folder.children.map(renderFolderSubmenu),
        ],
      }
    }
    return {
      label: folder.title,
      icon: <FolderIcon className='h-4 w-4' />,
      onClick: () => handleMoveToFolder(folder.id),
    }
  }

  const menuItems: (MenuItem | null)[] = [
    {
      label: 'Rename',
      icon: <EditIcon className='h-4 w-4' />,
      onClick: () => setIsRenaming(true),
    },
    {
      label: 'Move to folder',
      icon: <MoveIcon className='h-4 w-4' />,
      type: 'submenu' as const,
      submenuItems: [
        {
          type: 'search',
          label: 'Find a folder',
          icon: <SearchIcon className='h-4 w-4' />,
        },
        {
          label: 'Create folder',
          icon: <PlusIcon className='h-4 w-4' />,
          onClick: () => openCreateFolderDialog(null),
          isCreateButton: true,
        },
        {
          label: 'Root (No folder)',
          icon: <FolderInputIcon className='h-4 w-4' />,
          onClick: () => handleMoveToFolder(null),
        },
        ...filteredFolderTree.map(renderFolderSubmenu),
      ],
    },
    { type: 'separator' as const, label: '', icon: null },
    {
      label: 'Delete folder',
      icon: <TrashIcon className='h-4 w-4' />,
      onClick: () => setIsDeleteDialogOpen(true),
    },
  ]

  const renderMenuItem = (menuItem: any, index: number): React.ReactNode => {
    if (!menuItem) return null
    if (menuItem.type === 'separator')
      return <ContextMenuSeparator key={index} />
    if (menuItem.type === 'search')
      return (
        <div key={index} className='py-1.5 relative'>
          <SearchIcon className='h-4 w-4 absolute top-1/2 left-1 -translate-y-1/2' />
          <input
            type='text'
            placeholder={menuItem.label}
            value={folderSearchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFolderSearchQuery(e.target.value)}
            className='h-8 w-full pl-6 px-3 rounded-sm bg-subtle-secondary/50 text-sm focus:outline-none focus:ring-1 focus:ring-spotify'
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          />
        </div>
      )
    if (menuItem.type === 'submenu')
      return (
        <ContextMenuSub key={index}>
          <ContextMenuSubTrigger
            className='flex gap-2 cursor-pointer hover:bg-subtle-secondary'
            onClick={menuItem.onClick}>
            {menuItem.icon}
            <span>{menuItem.label}</span>
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className='bg-subtle'>
            {menuItem.submenuItems?.map((subItem: any, subIndex: number) =>
              renderMenuItem(subItem, subIndex)
            )}
          </ContextMenuSubContent>
        </ContextMenuSub>
      )
    return (
      <ContextMenuItem
        key={index}
        onClick={menuItem.onClick}
        className={cn(
          'flex gap-2 cursor-pointer hover:bg-subtle-secondary',
        )}>
        {menuItem.icon}
        <span>{menuItem.label}</span>
      </ContextMenuItem>
    )
  }

  return (
    <>
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <ContextMenu>
          <ContextMenuTrigger>{children}</ContextMenuTrigger>
          <ContextMenuContent className='w-56 bg-subtle'>
            {menuItems.map((menuItem, index) => renderMenuItem(menuItem, index))}
          </ContextMenuContent>
        </ContextMenu>
        <DialogContent className='bg-elevated'>
          <DialogHeader>
            <DialogTitle className='text-2xl'>Delete folder?</DialogTitle>
            <DialogDescription>
              This will delete <span className='font-bold'>{item.title}</span> & nested folders
              excluding the playlists. Playlists inside will be moved to the root.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className='flex items-center gap-4'>
            <DialogClose asChild>
              <Button variant='ghost' className='hover:scale-105 font-bold'>
                Cancel
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                onClick={handleDelete}
                className='rounded-full p-6 px-8 hover:scale-105 font-bold'
                variant='destructive'>
                Delete
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRenaming} onOpenChange={setIsRenaming}>
        <DialogContent className='bg-elevated'>
          <DialogHeader>
            <DialogTitle className='text-2xl'>Rename Folder</DialogTitle>
          </DialogHeader>
          <input
            type='text'
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className='w-full p-3 rounded-sm bg-base border border-subtle'
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename()
              if (e.key === 'Escape') setIsRenaming(false)
            }}
          />
          <DialogFooter className='flex items-center gap-4'>
            <DialogClose asChild>
              <Button variant='ghost' className='hover:scale-105 font-bold'>
                Cancel
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                onClick={handleRename}
                className='rounded-full p-6 px-8 hover:scale-105 font-bold bg-spotify text-black hover:bg-spotify/90'>
                Rename
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CreateFolderPopup
        parentId={targetParentId}
        trigger={<button ref={createFolderTriggerRef} className='hidden' />}
      />
    </>
  )
}
