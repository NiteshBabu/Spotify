import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { createFolder } from '@/lib/dal/playlist.action'
import { useLibraryStore } from '@/store/library.store'
import { useQueryClient } from '@tanstack/react-query'
import { FolderPlusIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

interface CreateFolderPopupProps {
  trigger: React.ReactNode
}

export function CreateFolderPopup({
  trigger,
}: CreateFolderPopupProps) {
  const [open, setOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const { currentFolderId } = useLibraryStore()

  const queryClient = useQueryClient()

  const handleCreate = async () => {
    if (!folderName.trim()) return

    setIsCreating(true)
    setOpen(false)

    toast.promise(
      async () => {
        await createFolder(currentFolderId, folderName)
        queryClient.invalidateQueries({ queryKey: ['spotify', 'library'] })
        queryClient.invalidateQueries({ queryKey: ['spotify', 'folders'] })
        setIsCreating(false)
      },
      {
        loading: 'Creating folder...',
        success: 'Folder created',
        error: 'Failed to create folder',
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Create New Folder</DialogTitle>
        </DialogHeader>
        <div className='flex flex-col gap-4 py-4'>
          <div className='flex items-center gap-4'>
            <div className='w-16 h-16 bg-subtle rounded-sm grid place-content-center'>
              <FolderPlusIcon className='text-spotify' size={32} />
            </div>
            <input
              type='text'
              placeholder='Folder name'
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              className='flex-1 p-3 rounded-sm bg-base border border-subtle text-white placeholder:text-neutral-400'
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate()
              }}
            />
          </div>
          <div className='flex gap-2 justify-end'>
            <button
              onClick={() => setOpen(false)}
              className='px-4 py-2 rounded-sm hover:bg-subtle disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
              disabled={isCreating}>
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!folderName.trim() || isCreating}
              className='px-6 py-2 rounded-sm bg-white text-black font-bold hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'>
              {isCreating ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
