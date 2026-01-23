'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { getCuratedItems } from '@/lib/dal/playlist.action'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useQuery } from '@tanstack/react-query'

const topPlaylists = [
  "37i9dQZEVXbMDoHDwVN2tF",
  "37i9dQZEVXbLRQDuF5jeBp",
  "37i9dQZEVXbLZ52XmnySJg"
]

function TopPlaylists() {
  // const playlistQueries = useQueries({
  //   queries: topPlaylists.map(id => ({
  //     queryKey: ['spotify', 'playlist', id],
  //     queryFn: () => getPlaylist(id),
  //     select: d => {
  //       console.log({ d })
  //       return d
  //     }
  //   }))
  // })


  const { data: playlists } = useQuery({
    queryFn: getCuratedItems,
    queryKey: ['spotify', 'curated-items']
  })

  return (
    <div className='relative group'>
      <HorizontalScroller>
        {playlists?.map((item, index) => <BrowseCard item={item.snapshot as LibraryItemBase} key={item?.id} />)}
      </HorizontalScroller>
    </div>
  )
}

export default TopPlaylists

