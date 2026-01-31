'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import { getCuratedItems } from '@/lib/dal/playlist.action'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useQuery } from '@tanstack/react-query'


function TopPlaylists() {

  const { data: playlists, isPending } = useQuery({
    queryFn: getCuratedItems,
    queryKey: ['spotify', 'curated-items']
  })

  return (
    <div >

      <SkeletonWrapper isFetching={isPending} className='w-[40ch]'>
        <h2 className='text-2xl font-bold mb-2'>Global Hits</h2>
      </SkeletonWrapper>
      <HorizontalScroller>
        {playlists?.map((item) => <BrowseCard item={item.snapshot as LibraryItemBase} key={item?.id} />)}
      </HorizontalScroller>
    </div>
  )
}

export default TopPlaylists

