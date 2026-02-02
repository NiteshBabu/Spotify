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
import { playlistsMutation } from '@/hooks/mutations'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useLibraryStore } from '@/store/library.store'
import { useQueryClient } from '@tanstack/react-query'
import {
  CheckIcon,
  DiscIcon,
  FileMusicIcon,
  FilterIcon,
  FolderIcon,
  FolderPlusIcon,
  Grid2x2Icon,
  Grid3x3Icon,
  ListIcon,
  ListMusicIcon,
  MenuIcon,
  MicIcon,
  RefreshCwIcon,
  SortAscIcon
} from 'lucide-react'
import { ReactNode, useMemo, useState } from 'react'
import { CreateFolderPopup } from '../CreateFolderPopup'

export default function LibraryPaneContextMenu({
  children,
  items = [],
}: {
  children: ReactNode
  items?: LibraryItemBase[]
}) {
  const queryClient = useQueryClient()
  const createPlaylist = playlistsMutation.useCreatePlaylist()
  const { mode, setMode, orderBy, setOrderBy, filter, setFilter } = useLibraryStore()
  const [folderTriggerKey, setFolderTriggerKey] = useState(0)

  // Determine which item types are present in the current pane
  const availableTypes = useMemo(() => {
    const types = new Set(items.map(item => item.type))
    return types
  }, [items])

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['spotify', 'library'] })
    queryClient.invalidateQueries({ queryKey: ['spotify', 'folders'] })
    queryClient.invalidateQueries({ queryKey: ['spotify', 'library'] })
  }

  const handleCreateFolder = () => {
    setFolderTriggerKey(prev => prev + 1)
    setTimeout(() => {
      document.getElementById('hidden-folder-trigger')?.click()
    }, 10)
  }

  const menuItems = [
    {
      label: 'Create playlist',
      icon: <FileMusicIcon className='h-4 w-4' />,
      onClick: createPlaylist,
    },
    {
      label: 'Create folder',
      icon: <FolderPlusIcon className='h-4 w-4' />,
      onClick: handleCreateFolder,
    },
    {
      type: 'separator' as const,
    },
    {
      label: 'Filter by type',
      icon: <FilterIcon className='h-4 w-4' />,
      type: 'submenu' as const,
      submenuItems: [
        {
          label: 'Show all',
          icon: <ListMusicIcon className='h-4 w-4' />,
          onClick: () => setFilter(null),
          active: filter === null,
        },
        availableTypes.has('playlist') && {
          label: 'Playlists',
          icon: <ListMusicIcon className='h-4 w-4' />,
          onClick: () => setFilter('playlist'),
          active: filter === 'playlist',
        },
        availableTypes.has('folder') && {
          label: 'Folders',
          icon: <FolderIcon className='h-4 w-4' />,
          onClick: () => setFilter('folder'),
          active: filter === 'folder',
        },
        availableTypes.has('album') && {
          label: 'Albums',
          icon: <DiscIcon className='h-4 w-4' />,
          onClick: () => setFilter('album'),
          active: filter === 'album',
        },
        availableTypes.has('artist') && {
          label: 'Artists',
          icon: <MicIcon className='h-4 w-4' />,
          onClick: () => setFilter('artist'),
          active: filter === 'artist',
        },
      ].filter(Boolean),
    },
    {
      label: 'Display mode',
      icon: <MenuIcon className='h-4 w-4' />,
      type: 'submenu' as const,
      submenuItems: [
        {
          label: 'Compact',
          icon: <MenuIcon className='h-4 w-4' />,
          onClick: () => setMode('compact'),
          active: mode === 'compact',
        },
        {
          label: 'List',
          icon: <ListIcon className='h-4 w-4' />,
          onClick: () => setMode('list'),
          active: mode === 'list',
        },
        {
          label: 'Grid compact',
          icon: <Grid3x3Icon className='h-4 w-4' />,
          onClick: () => setMode('grid-compact'),
          active: mode === 'grid-compact',
        },
        {
          label: 'Grid',
          icon: <Grid2x2Icon className='h-4 w-4' />,
          onClick: () => setMode('grid'),
          active: mode === 'grid',
        },
      ],
    },
    {
      label: 'Sort by',
      icon: <SortAscIcon className='h-4 w-4' />,
      type: 'submenu' as const,
      submenuItems: [
        {
          label: 'Recently updated',
          onClick: () => setOrderBy('timestamp'),
          active: orderBy === 'timestamp',
        },
        {
          label: 'Alphabetical',
          onClick: () => setOrderBy('name'),
          active: orderBy === 'name',
        },
      ],
    },
    {
      type: 'separator' as const,
    },
    {
      label: 'Refresh library',
      icon: <RefreshCwIcon className='h-4 w-4' />,
      onClick: handleRefresh,
    },
  ]

  const renderMenuItem = (menuItem: any, index: number): React.ReactNode => {
    if (!menuItem) return null

    if (menuItem.type === 'separator') {
      return <ContextMenuSeparator key={index} />
    }

    if (menuItem.type === 'submenu') {
      return (
        <ContextMenuSub key={index}>
          <ContextMenuSubTrigger className='flex gap-2 cursor-pointer hover:bg-subtle-secondary'>
            {menuItem.icon}
            <span>{menuItem.label}</span>
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className='bg-subtle'>
            {menuItem.submenuItems?.map((subItem: any, subIndex: number) => (
              <ContextMenuItem
                key={subIndex}
                onClick={subItem.onClick}
                className='flex gap-2 cursor-pointer hover:bg-subtle-secondary justify-between'>
                <div className='flex gap-2 items-center'>
                  {subItem.icon}
                  <span>{subItem.label}</span>
                </div>
                {subItem.active && <CheckIcon className='h-4 w-4 text-spotify' />}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
      )
    }

    return (
      <ContextMenuItem
        key={index}
        onClick={menuItem.onClick}
        className='flex gap-2 cursor-pointer hover:bg-subtle-secondary'>
        {menuItem.icon}
        <span>{menuItem.label}</span>
      </ContextMenuItem>
    )
  }

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className='w-56 bg-subtle'>
          {menuItems.map((menuItem, index) => renderMenuItem(menuItem, index))}
        </ContextMenuContent>
      </ContextMenu>

      <CreateFolderPopup
        key={folderTriggerKey}
        trigger={<button id='hidden-folder-trigger' className='hidden' />}
      />
    </>
  )
}
