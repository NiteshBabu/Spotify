import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { getPlaylist } from '@/lib/dal/playlist.action'
import { getRecentlyPlayed } from '@/lib/dal/track.action'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyExternalFetch } from '@/lib/spotify.server'
import { auth } from '@clerk/nextjs/server'

async function ListenMore() {

  const { userId } = await auth()

  if (!userId) return null

  try {
    const recentlyPlayed = await getRecentlyPlayed()

    const seededPlaylistsId = await
      spotifyExternalFetch(`seed_to_playlist?uri=spotify:artist:${recentlyPlayed[1].trackSnapshot.subtitles?.[1].href?.split("/")[2]}`)
    const seededPlaylists = await getPlaylist(seededPlaylistsId.mediaItems[0].uri.split(":")[2])

    console.log({ seededPlaylists })
    return (
      <div className='relative group'>

        <HorizontalScroller>

          <BrowseCard item={parseSpotifyItem(seededPlaylists.playlist)} key={seededPlaylists.playlist?.id} />
        </HorizontalScroller>
      </div>
    )
  } catch (error) {
    console.log('seed_to_playlist not available:', error)
    return null
  }
}

export default ListenMore
