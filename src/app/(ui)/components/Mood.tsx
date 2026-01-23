'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import { useSearch } from '@/hooks/queries/others'
import { LibraryItemBase, parseSpotifyItem } from '@/lib/parseSpotifyItems'

function Mood({ mood }: { mood: string }) {
  const { data: newReleases, isPending } = useSearch(`genre:${mood}`)

  const items: (LibraryItemBase | { type: 'skeleton' } | null)[] = isPending
    ? Array.from({ length: 10 }, () => ({
      type: 'skeleton',
    }))
    : (newReleases?.playlists?.items.filter(Boolean).map(i => parseSpotifyItem(i)) ?? [])

  return (
    <div className='relative group'>
      <SkeletonWrapper isFetching={isPending} className='w-[40ch]'>
        <h2 className='text-2xl font-bold mb-2 capitalize'>{mood}</h2>
      </SkeletonWrapper>
      <HorizontalScroller>
        {items.map((item, index) =>
          item?.type === 'skeleton' ? (
            <BrowseCard item={null} key={`skeleton-${index}`} />
          ) : (
            <BrowseCard item={item} key={item?.id} isFetching={isPending} />
          ),
        )}
      </HorizontalScroller>
    </div>
  )
}

export default Mood
