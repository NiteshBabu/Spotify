import type { IAlbum } from '@/interfaces/albums'
import type { IArtist } from '@/interfaces/artist'
import type { ITrack } from '@/interfaces/track'
import { LRUCache } from 'lru-cache'
import Innertube, { Platform, UniversalCache, type Types } from 'youtubei.js'

// Suppress YouTubeJS Text parsing warnings
const originalWarn = console.warn
console.warn = (...args: any[]) => {
  const message = args[0]?.toString() || ''
  if (message.includes('[YOUTUBEJS][Text]') || message.includes('Unable to find matching run')) {
    return // Suppress this specific warning
  }
  originalWarn.apply(console, args)
}

// Cache for YouTube API responses
const globalCache = new LRUCache<string, any>({
  max: 1000,
  ttl: 60000 * 60, // 60 mins
})

// Singleton YouTube client instance
let youtubeClient: Innertube | null = null

async function getYouTubeClient(): Promise<Innertube> {
  if (youtubeClient) {
    return youtubeClient
  }

  // Set up custom JavaScript interpreter for URL deciphering
  Platform.shim.eval = async (data: Types.BuildScriptResult, env: Record<string, Types.VMPrimative>) => {
    const properties = []

    if (env.n) {
      properties.push(`n: exportedVars.nFunction("${env.n}")`)
    }

    if (env.sig) {
      properties.push(`sig: exportedVars.sigFunction("${env.sig}")`)
    }

    const code = `${data.output}\nreturn { ${properties.join(', ')} }`

    return new Function(code)()
  }

  youtubeClient = await Innertube.create({
    cache: new UniversalCache(false),
    generate_session_locally: true,
  })

  return youtubeClient
}

/**
 * Convert YouTube Music data to Spotify-compatible Track format
 */
function convertYouTubeTrackToSpotify(ytTrack: any): ITrack {
  // Handle multiple thumbnail formats YouTube might return
  let thumbnails = ytTrack.thumbnails
    || ytTrack.thumbnail?.contents
    || ytTrack.thumbnail?.thumbnails
    || ytTrack.thumbnail
    || []

  // Ensure thumbnails is always an array
  if (!Array.isArray(thumbnails)) {
    thumbnails = thumbnails.contents || thumbnails.thumbnails || []
  }

  const bestThumbnail = thumbnails[thumbnails.length - 1] || {}

  let durationMs = 0
  if (ytTrack.duration) {
    if (typeof ytTrack.duration === 'number') {
      durationMs = ytTrack.duration * 1000
    } else if (ytTrack.duration.seconds) {
      durationMs = ytTrack.duration.seconds * 1000
    } else if (ytTrack.duration.text) {
      const parts = ytTrack.duration.text.split(':').map(Number)
      if (parts.length === 2) {
        durationMs = (parts[0] * 60 + parts[1]) * 1000
      } else if (parts.length === 3) {
        durationMs = (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000
      }
    }
  }

  // Use a special album ID prefix for tracks without a real album
  const albumId = ytTrack.album?.id || `track-album-${ytTrack.id || ytTrack.video_id || ''}`

  const images = thumbnails.length > 0
    ? thumbnails.map((thumb: any) => ({
      url: thumb.url,
      width: thumb.width || 0,
      height: thumb.height || 0,
    }))
      .sort((a: any, b: any) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
    : [{
      url: 'https://placehold.co/300x300.png?text=Track',
      width: 300,
      height: 300,
    }]

  return {
    album: {
      album_type: 'single',
      artists: ytTrack.artists?.map((artist: any) => ({
        external_urls: { spotify: '' },
        href: '',
        id: artist.channel_id || artist.id || '',
        name: artist.name || '',
        type: 'artist' as const,
        uri: `youtube:artist:${artist.channel_id || artist.id || ''}`,
      })) || [],
      available_markets: ['US'],
      external_urls: { spotify: '' },
      href: '',
      id: albumId,
      images: images,
      name: ytTrack.album?.name || 'Unknown Album',
      release_date: ytTrack.year || new Date().getFullYear().toString(),
      release_date_precision: 'year' as const,
      total_tracks: 1,
      tracks: { items: [] },
      type: 'album' as const,
      uri: `youtube:album:${albumId}`,
    },
    artists: ytTrack.artists?.map((artist: any) => ({
      external_urls: { spotify: '' },
      href: '',
      id: artist.channel_id || artist.id || '',
      name: artist.name || '',
      type: 'artist' as const,
      uri: `youtube:artist:${artist.channel_id || artist.id || ''}`,
    })) || [],
    available_markets: ['US'],
    disc_number: 1,
    duration_ms: durationMs,
    explicit: false,
    external_ids: { isrc: '' },
    external_urls: { spotify: '' },
    href: '',
    id: ytTrack.id || ytTrack.video_id || '',
    is_local: false,
    is_playable: true,
    name: ytTrack.title || '',
    plays: parseInt(ytTrack.views || '0'),
    popularity: 0,
    preview_url: '',
    track_number: 1,
    type: 'track' as const,
    uri: `youtube:track:${ytTrack.id || ytTrack.video_id || ''}`,
  }
}

/**
 * Parse YouTube subscriber/audience count string (e.g., "87.7M", "500K") to number
 */
function parseSubscriberCount(subscriberText: string): number {
  if (!subscriberText || subscriberText === '0') return 0

  const text = subscriberText.trim().toUpperCase()
  const match = text.match(/([\d.]+)([MK]?)/)

  if (!match) return 0

  const number = parseFloat(match[1])
  const suffix = match[2]

  if (suffix === 'M') {
    return Math.floor(number * 1000000)
  } else if (suffix === 'K') {
    return Math.floor(number * 1000)
  }

  return Math.floor(number)
}

/**
 * Convert YouTube Music artist to Spotify-compatible Artist format
 */
function convertYouTubeArtistToSpotify(ytArtist: any): IArtist {
  // Handle multiple thumbnail formats YouTube might return
  let thumbnails = ytArtist.thumbnails
    || ytArtist.thumbnail?.contents
    || ytArtist.thumbnail?.thumbnails
    || ytArtist.thumbnail
    || []

  // Ensure thumbnails is always an array
  if (!Array.isArray(thumbnails)) {
    thumbnails = thumbnails.contents || thumbnails.thumbnails || []
  }

  // Ensure at least one placeholder image if no thumbnails
  const images = thumbnails.length > 0
    ? thumbnails.map((thumb: any) => ({
      url: thumb.url,
      height: thumb.height || 0,
      width: thumb.width || 0,
    }))
      .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
    : [
      {
        url: 'https://placehold.co/300x300.png?text=No+Image',
        height: 300,
        width: 300,
      },
    ]

  return {
    external_urls: { spotify: '' },
    followers: {
      href: '',
      total: parseSubscriberCount(ytArtist.subscribers || '0'),
    },
    genres: [],
    href: '',
    id: ytArtist.id || ytArtist.channel_id || '',
    images: images,
    name: ytArtist.name || ytArtist.title || '',
    popularity: 0,
    type: 'artist' as const,
    uri: `youtube:artist:${ytArtist.id || ytArtist.channel_id || ''}`,
  }
}

/**
 * Convert YouTube Music album/playlist to Spotify-compatible Album format
 */
function convertYouTubeAlbumToSpotify(ytAlbum: any): IAlbum {
  // Check if thumbnail is already an array or if it's nested
  let thumbnails = Array.isArray(ytAlbum.thumbnail)
    ? ytAlbum.thumbnail
    : (ytAlbum.thumbnails
      || ytAlbum.thumbnail?.contents
      || ytAlbum.thumbnail?.thumbnails
      || [])

  // Ensure thumbnails is always an array
  if (!Array.isArray(thumbnails)) {
    thumbnails = thumbnails.contents || thumbnails.thumbnails || []
  }

  // Map thumbnails to images format, or use placeholder
  const images = thumbnails.length > 0
    ? thumbnails.map((thumb: any) => ({
      url: thumb.url,
      width: thumb.width || 0,
      height: thumb.height || 0,
    }))
      .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
    : [{
      url: 'https://placehold.co/300x300.png?text=Album',
      width: 300,
      height: 300,
    }]

  return {
    album_type: ytAlbum.type === 'playlist' ? 'compilation' : 'album' as any,
    artists: ytAlbum.artists?.map((artist: any) => ({
      external_urls: { spotify: '' },
      href: '',
      id: artist.channel_id || artist.id || '',
      name: artist.name || '',
      type: 'artist' as const,
      uri: `youtube:artist:${artist.channel_id || artist.id || ''}`,
    })) || [],
    available_markets: ['US'],
    external_urls: { spotify: '' },
    href: '',
    id: ytAlbum.id || ytAlbum.playlist_id || '',
    images: images,
    name: ytAlbum.title || '',
    release_date: ytAlbum.year || new Date().getFullYear().toString(),
    release_date_precision: 'year' as const,
    total_tracks: ytAlbum.track_count || 0,
    tracks: {
      items: ytAlbum.tracks?.map(convertYouTubeTrackToSpotify) || [],
    },
    type: 'album' as const,
    uri: `youtube:album:${ytAlbum.id || ytAlbum.playlist_id || ''}`,
  }
}

/**
 * Main YouTube fetch function with caching
 */
export async function youtubeFetch<T = any>(
  endpoint: string,
  options?: any,
): Promise<T> {
  // Detect Spotify IDs (22-character alphanumeric strings) and return early fallback
  const spotifyIdPattern = /^[a-zA-Z0-9]{22}$/

  // Extract ID from endpoint
  let idToCheck: string | null = null
  if (endpoint.match(/^\/?artists\/(.+)/)) {
    const parts = endpoint.split('/')
    idToCheck = parts[parts.length - 1].split('?')[0]
  } else if (endpoint.match(/^\/?albums\/(.+)/)) {
    const parts = endpoint.split('/')
    idToCheck = parts[parts.length - 1].split('?')[0]
  } else if (endpoint.match(/^\/?tracks\/(.+)/)) {
    const parts = endpoint.split('/')
    idToCheck = parts[parts.length - 1].split('?')[0]
  }

  // If this looks like a Spotify ID, return placeholder data immediately
  if (idToCheck && spotifyIdPattern.test(idToCheck)) {
    console.warn(`Detected Spotify ID format (${idToCheck}), returning placeholder data`)

    if (endpoint.match(/^\/?artists\//)) {
      return {
        id: idToCheck,
        name: 'Artist from Spotify (not available on YouTube Music)',
        images: [{
          url: 'https://placehold.co/300x300.png?text=Spotify+Only',
          height: 300,
          width: 300,
        }],
        external_urls: { spotify: '' },
        followers: { href: '', total: 0 },
        genres: [],
        href: '',
        popularity: 0,
        type: 'artist',
        uri: `spotify:artist:${idToCheck}`,
      } as T
    } else if (endpoint.match(/^\/?albums\//)) {
      return {
        id: idToCheck,
        name: 'Album from Spotify (not available on YouTube Music)',
        album_type: 'album',
        artists: [],
        available_markets: ['US'],
        external_urls: { spotify: '' },
        href: '',
        images: [{
          url: 'https://placehold.co/300x300.png?text=Spotify+Only',
          height: 300,
          width: 300,
        }],
        release_date: new Date().toISOString().split('T')[0],
        release_date_precision: 'day',
        total_tracks: 0,
        tracks: { items: [] },
        type: 'album',
        uri: `spotify:album:${idToCheck}`,
      } as T
    } else if (endpoint.match(/^\/?tracks\//)) {
      return {
        id: idToCheck,
        name: 'Track from Spotify (not available on YouTube Music)',
        album: {
          id: '',
          name: '',
          images: [],
          release_date: '',
          release_date_precision: 'day',
          album_type: 'album',
          artists: [],
          available_markets: [],
          external_urls: { spotify: '' },
          href: '',
          total_tracks: 0,
          tracks: { items: [] },
          type: 'album',
          uri: '',
        },
        artists: [],
        available_markets: ['US'],
        disc_number: 1,
        duration_ms: 0,
        explicit: false,
        external_ids: { isrc: '' },
        external_urls: { spotify: '' },
        href: '',
        is_local: false,
        is_playable: false,
        plays: 0,
        popularity: 0,
        preview_url: '',
        track_number: 1,
        type: 'track',
        uri: `spotify:track:${idToCheck}`,
      } as T
    }
  }

  // Caching disabled for debugging
  // const cacheKey = `youtube:${endpoint}:${JSON.stringify(options || {})}`
  // const cached = globalCache.get(cacheKey)

  // if (cached) {
  //   console.log('XXXXXXXXXXXXXX YouTube Cache Hit XXXXXXXXXXXXXXX')
  //   return cached
  // }

  const yt = await getYouTubeClient()

  let result: any

  try {
    // Handle different endpoint types
    // Handle bulk tracks fetch: tracks?ids=id1,id2,id3
    if (endpoint.startsWith('tracks?')) {
      const url = new URL(`http://dummy.com/${endpoint}`)
      const ids = url.searchParams.get('ids')?.split(',').filter(Boolean) || []

      if (ids.length === 0) {
        return { tracks: [] } as T
      }
      // Fetch each track individually using YouTube Music API
      const trackPromises = ids.map(async (id) => {
        try {
          const videoId = id.trim()

          // Use YouTube Music API for proper music metadata including album info
          const info = await yt.music.getInfo(videoId)

          if (!info?.basic_info) {
            console.error(`❌ No basic_info for ${videoId}`)
            return null
          }

          const title = info.basic_info.title || ''
          const thumbnails = info.basic_info.thumbnail || []
          const duration = info.basic_info.duration || 0

          // Get artist info from the appropriate location
          let artists: any[] = []
          if (info.basic_info?.channel) {
            artists = [{
              name: info.basic_info.channel.name || info.basic_info.author || '',
              id: info.basic_info.channel.id || info.basic_info.channel_id || '',
              channel_id: info.basic_info.channel.id || info.basic_info.channel_id || '',
            }]
          } else if (info.basic_info?.author) {
            artists = [{
              name: info.basic_info.author,
              id: info.basic_info.channel_id || '',
              channel_id: info.basic_info.channel_id || '',
            }]
          }

          const trackData = {
            id: videoId,
            video_id: videoId,
            title: title,
            artists: artists,
            duration: { seconds: duration },
            thumbnails: (Array.isArray(thumbnails) ? thumbnails : (thumbnails as any)?.thumbnails) || [],
          }

          return convertYouTubeTrackToSpotify(trackData)
        } catch (err) {
          console.error(`❌ Error fetching ${id}:`, err instanceof Error ? err.message : String(err))
          return null
        }
      })

      const tracks = (await Promise.all(trackPromises)).filter(Boolean)

      return { tracks } as T
    }

    if (endpoint.startsWith('search')) {
      const url = new URL(`http://dummy.com/${endpoint}`)
      const searchQuery = url.searchParams.get('q') || 'willow'

      // Search without filter to get all types
      const searchResult = await yt.music.search(searchQuery)

      // Parse search results from sections
      let topResult: any = null
      const songs: any[] = []
      const artists: any[] = []
      const albums: any[] = []
      const playlists: any[] = []

      if (searchResult.contents) {
        searchResult.contents.forEach((section: any) => {
          if (!section.contents) return

          // MusicCardShelf is usually the "Top result" section
          if (section.type === 'MusicCardShelf' && !topResult) {
            if (section.contents && section.contents.length > 0) {
              topResult = section.contents[0]
            } else {
              topResult = {
                id: section.endpoint?.payload?.videoId || section.endpoint?.payload?.browseId,
                title: section.title?.text || section.title,
                thumbnail: section.thumbnail,
                thumbnails: section.thumbnail?.contents || section.thumbnail?.thumbnails || section.thumbnails,
                item_type: section.endpoint?.payload?.videoId ? 'song' :
                  section.endpoint?.payload?.browseId?.startsWith('UC') ? 'artist' : 'album',
                duration: section.subtitle ? true : false, // Assume it has duration if subtitle exists
              }
            }
          }

          // MusicShelf contains all other results
          if (section.type === 'MusicShelf') {
            section.contents.forEach((item: any) => {
              // Determine item type based on various properties
              const itemType = item.item_type || item.type
              const subtitle = item.subtitle || ''

              if (itemType === 'song' || item.duration || (item.album && item.artists)) {
                songs.push(item)
              } else if (itemType === 'artist' || item.subscribers) {
                artists.push(item)
              } else if (itemType === 'album' && item.year) {
                albums.push(item)
              } else if (itemType === 'playlist' || item.item_count) {
                playlists.push(item)
              } else {
                // Fallback: try to determine by checking available properties
                if (item.duration) {
                  songs.push(item)
                } else if (item.subscribers) {
                  artists.push(item)
                } else if (item.year && !item.duration) {
                  albums.push(item)
                } else if (item.item_count) {
                  playlists.push(item)
                }
              }
            })
          }
        })
      }

      result = {
        // Top result (if available)
        topResult: topResult ? {
          type: topResult.item_type || 'song',
          track: topResult.duration ? convertYouTubeTrackToSpotify({
            id: topResult.id,
            video_id: topResult.id,
            title: topResult.title,
            artists: topResult.artists || [],
            duration: topResult.duration,
            thumbnail: topResult.thumbnail,
            thumbnails: topResult.thumbnail?.contents || topResult.thumbnail?.thumbnails || topResult.thumbnails,
          }) : null,
          artist: topResult.subscribers ? convertYouTubeArtistToSpotify({
            id: topResult.id,
            channel_id: topResult.id,
            name: topResult.name || topResult.title,
            thumbnail: topResult.thumbnail,
            thumbnails: topResult.thumbnail?.contents || topResult.thumbnail?.thumbnails || topResult.thumbnails,
            subscribers: topResult.subscribers || '0',
          }) : null,
          album: topResult.year ? convertYouTubeAlbumToSpotify({
            id: topResult.id,
            title: topResult.title,
            artists: topResult.artists || [],
            thumbnail: topResult.thumbnail,
            thumbnails: topResult.thumbnail?.contents || topResult.thumbnail?.thumbnails || topResult.thumbnails,
            year: topResult.year,
          }) : null,
        } : null,
        tracks: {
          items: songs.map((song: any) =>
            convertYouTubeTrackToSpotify({
              id: song.id,
              video_id: song.id,
              title: song.title,
              artists: song.artists || [],
              duration: song.duration,
              thumbnail: song.thumbnail,
              thumbnails: song.thumbnail?.contents || song.thumbnail?.thumbnails || song.thumbnails,
            })
          ),
        },
        artists: {
          items: artists.map((artist: any) =>
            convertYouTubeArtistToSpotify({
              id: artist.id,
              channel_id: artist.id,
              name: artist.name || artist.title,
              thumbnail: artist.thumbnail,
              thumbnails: artist.thumbnail?.contents || artist.thumbnail?.thumbnails || artist.thumbnails,
              subscribers: artist.subscribers || '0',
            })
          ),
        },
        albums: {
          items: albums.map((album: any) =>
            convertYouTubeAlbumToSpotify({
              id: album.id,
              title: album.title,
              artists: album.artists || [],
              thumbnail: album.thumbnail,
              thumbnails: album.thumbnail?.contents || album.thumbnail?.thumbnails || album.thumbnails,
              year: album.year,
            })
          ),
        },
        playlists: {
          items: playlists.map((playlist: any) => {
            // Extract and normalize playlist thumbnails
            let playlistThumbs: any[] = []
            if (Array.isArray(playlist.thumbnail)) {
              playlistThumbs = playlist.thumbnail
            } else if (playlist.thumbnail?.contents && Array.isArray(playlist.thumbnail.contents)) {
              playlistThumbs = playlist.thumbnail.contents
            } else if (playlist.thumbnail?.thumbnails && Array.isArray(playlist.thumbnail.thumbnails)) {
              playlistThumbs = playlist.thumbnail.thumbnails
            } else if (playlist.thumbnails && Array.isArray(playlist.thumbnails)) {
              playlistThumbs = playlist.thumbnails
            }

            const images = playlistThumbs.length > 0
              ? playlistThumbs.map((t: any) => ({
                url: t.url,
                width: t.width || 0,
                height: t.height || 0,
              }))
                .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
              : [{
                url: 'https://placehold.co/300x300.png?text=Playlist',
                width: 300,
                height: 300,
              }]

            return {
              id: playlist.id,
              name: playlist.title,
              description: '',
              images,
              owner: { display_name: playlist.author?.name || '' },
              tracks: { total: parseInt(playlist.item_count) || 0 },
              type: 'playlist',
              uri: `youtube:playlist:${playlist.id}`,
            }
          }),
        },
      }
    } else if (endpoint.startsWith('browse/new-releases')) {
      // Get new music releases from YouTube Music explore page
      const explore = await yt.music.getExplore()
      const sections = explore?.sections || []

      const releases = sections
        .flatMap((section: any) => section.contents || [])
        .filter((item: any) => {
          // Filter for albums only, exclude playlists (IDs starting with VL or VLPL)
          const id = item.id || ''
          return (item.type === 'MusicTwoRowItem' || item.type === 'MusicResponsiveListItem')
            && !id.startsWith('VL')
            && !id.startsWith('VLPL')
        })
        .slice(0, 20)

      result = {
        albums: {
          items: releases.map((item: any) => ({
            album_type: 'album',
            artists: item.artists || [],
            available_markets: ['US'],
            external_urls: { spotify: '' },
            href: '',
            id: item.id || '',
            images: (item.thumbnails || []).map((t: any) => ({
              url: t.url,
              width: t.width || 0,
              height: t.height || 0,
            }))
              .sort((a, b) => (b.width * b.height) - (a.width * a.height)), // Sort largest first
            name: item.title?.text || item.title || '',
            release_date: new Date().toISOString().split('T')[0],
            release_date_precision: 'day',
            total_tracks: 0,
            tracks: { items: [] },
            type: 'album',
            uri: `youtube:album:${item.id || ''}`,
          })),
        },
      }
    } else if (endpoint.startsWith('browse/featured-playlists')) {
      const explore = await yt.music.getExplore()
      const sections = explore?.sections || []

      const playlists = sections
        .flatMap((section: any) => section.contents || [])
        .filter((item: any) => item.type === 'MusicCarouselShelf')
        .flatMap((shelf: any) => shelf.contents || [])
        .slice(0, 20)

      result = {
        playlists: {
          items: playlists.map((item: any) => ({
            id: item.id || '',
            name: item.title?.text || item.title || '',
            description: item.description || '',
            images: (item.thumbnails || []).map((t: any) => ({
              url: t.url,
              width: t.width,
              height: t.height,
            }))
              .sort((a, b) => (b.width * b.height) - (a.width * a.height)), // Sort largest first
            owner: { display_name: '' },
            tracks: { total: 0 },
            type: 'playlist',
            uri: `youtube:playlist:${item.id || ''}`,
          })),
        },
      }
    } else if (endpoint.startsWith('browse/categories')) {
      // YouTube Music doesn't have categories like Spotify
      // We'll create mock categories based on common moods
      result = {
        categories: {
          items: [
            { id: 'pop', name: 'Pop', icons: [{ url: '' }] },
            { id: 'rock', name: 'Rock', icons: [{ url: '' }] },
            { id: 'hip-hop', name: 'Hip-Hop', icons: [{ url: '' }] },
            { id: 'electronic', name: 'Electronic', icons: [{ url: '' }] },
            { id: 'classical', name: 'Classical', icons: [{ url: '' }] },
            { id: 'jazz', name: 'Jazz', icons: [{ url: '' }] },
            { id: 'workout', name: 'Workout', icons: [{ url: '' }] },
            { id: 'chill', name: 'Chill', icons: [{ url: '' }] },
            { id: 'focus', name: 'Focus', icons: [{ url: '' }] },
            { id: 'party', name: 'Party', icons: [{ url: '' }] },
          ],
        },
      }
    } else if (endpoint.match(/^\/?playlists\/(.+)/)) {
      const parts = endpoint.split('/')
      const playlistId = parts[parts.length - 1].split('?')[0]
      const playlist = await yt.music.getPlaylist(playlistId)

      // Safely access playlist properties
      const playlistHeader: any = playlist.header
      const playlistTitle = playlistHeader?.title?.text || playlistHeader?.title || ''
      const playlistDesc = playlistHeader?.description?.text || playlistHeader?.description || ''

      // Extract thumbnails - handle multiple possible locations like albums
      const headerThumbnail = playlistHeader?.thumbnail
      let playlistThumbs: any[] = []

      if (Array.isArray(headerThumbnail)) {
        playlistThumbs = headerThumbnail
      } else if (headerThumbnail?.thumbnails) {
        playlistThumbs = headerThumbnail.thumbnails
      } else if (headerThumbnail?.contents) {
        playlistThumbs = headerThumbnail.contents
      } else if (playlistHeader?.thumbnails) {
        playlistThumbs = playlistHeader.thumbnails
      }

      // Ensure at least one placeholder image
      const images = playlistThumbs.length > 0
        ? playlistThumbs.map((t: any) => ({
          url: t.url,
          width: t.width || 0,
          height: t.height || 0,
        }))
          .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
        : [{
          url: 'https://placehold.co/300x300.png?text=Playlist',
          width: 300,
          height: 300,
        }]

      result = {
        id: playlistId,
        name: playlistTitle,
        description: playlistDesc,
        images: images,
        owner: {
          display_name: '',
        },
        tracks: {
          items: (playlist.items || []).map((item: any) => {
            // Properly extract title - YouTube.js returns complex objects
            let trackTitle = ''
            if (typeof item.title === 'string') {
              trackTitle = item.title
            } else if (item.title?.text) {
              trackTitle = item.title.text
            } else if (item.title?.runs?.[0]?.text) {
              trackTitle = item.title.runs[0].text
            }

            let artists: any[] = []

            // YouTube Music playlists store artists in the `authors` field
            if (item.authors && Array.isArray(item.authors) && item.authors.length > 0) {
              artists = item.authors.map((author: any) => ({
                name: author.name || '',
                id: author.id || author.channel_id || '',
                channel_id: author.id || author.channel_id || '',
              }))
            }
            // Fallback: Try the artists array if it exists
            else if (item.artists && Array.isArray(item.artists) && item.artists.length > 0) {
              artists = item.artists.map((artist: any) => {
                let artistName = ''
                if (typeof artist.name === 'string') {
                  artistName = artist.name
                } else if (artist.name?.text) {
                  artistName = artist.name.text
                } else if (artist.name?.runs?.[0]?.text) {
                  artistName = artist.name.runs[0].text
                }

                return {
                  name: artistName,
                  id: artist.channel_id || artist.id || '',
                  channel_id: artist.channel_id || artist.id || '',
                }
              })
            }
            // Last resort: Try flex_columns
            else if (item.flex_columns && Array.isArray(item.flex_columns)) {
              const artistColumn = item.flex_columns[1]
              if (artistColumn?.title?.runs) {
                artistColumn.title.runs.forEach((run: any) => {
                  if (run.navigation_endpoint?.browse_endpoint?.browse_id) {
                    artists.push({
                      name: run.text || '',
                      id: run.navigation_endpoint.browse_endpoint.browse_id,
                      channel_id: run.navigation_endpoint.browse_endpoint.browse_id,
                    })
                  }
                })
              }
            }

            return {
              track: convertYouTubeTrackToSpotify({
                id: item.id,
                video_id: item.id,
                title: trackTitle,
                artists: artists,
                duration: item.duration,
                thumbnails: item.thumbnails,
                album: item.album ? {
                  name: item.album.name || item.album.text || '',
                  id: item.album.id || '',
                } : undefined,
              })
            }
          }),
          total: playlist.items?.length || 0,
        },
        type: 'playlist',
      }
    } else if (endpoint.match(/^\/?albums\/(.+)/)) {
      const parts = endpoint.split('/')
      const albumId = parts[parts.length - 1].split('?')[0]

      if (albumId.startsWith('track-album-')) {
        const trackId = albumId.replace('track-album-', '')

        try {
          const info = await yt.music.getInfo(trackId)
          const title = info.basic_info?.title || ''
          const thumbnails = info.basic_info?.thumbnail || []
          const duration = info.basic_info?.duration || 0

          let artists: any[] = []
          if (info.basic_info?.channel) {
            artists = [{
              name: info.basic_info.channel.name || info.basic_info.author || '',
              id: info.basic_info.channel.id || info.basic_info.channel_id || '',
              channel_id: info.basic_info.channel.id || info.basic_info.channel_id || '',
            }]
          } else if (info.basic_info?.author) {
            artists = [{
              name: info.basic_info.author,
              id: info.basic_info.channel_id || '',
              channel_id: info.basic_info.channel_id || '',
            }]
          }

          const track = convertYouTubeTrackToSpotify({
            id: trackId,
            video_id: trackId,
            title: title,
            artists: artists,
            duration: { seconds: duration },
            thumbnails: (Array.isArray(thumbnails) ? thumbnails : (thumbnails as any)?.thumbnails) || [],
          })

          // Ensure images array has at least a placeholder
          const imagesArray = ((Array.isArray(thumbnails) ? thumbnails : (thumbnails as any)?.thumbnails) || []).map((t: any) => ({
            url: t.url,
            width: t.width || 0,
            height: t.height || 0,
          }))
            .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first

          if (imagesArray.length === 0) {
            imagesArray.push({
              url: 'https://placehold.co/300x300.png?text=No+Image',
              width: 300,
              height: 300,
            })
          }

          result = {
            album_type: 'single',
            artists: artists.map((a: any) => ({
              external_urls: { spotify: '' },
              href: '',
              id: a.id || a.channel_id,
              name: a.name,
              type: 'artist' as const,
              uri: `youtube:artist:${a.id || a.channel_id}`,
            })),
            available_markets: ['US'],
            external_urls: { spotify: '' },
            href: '',
            id: albumId,
            images: imagesArray,
            name: title,
            release_date: new Date().getFullYear().toString(),
            release_date_precision: 'year',
            total_tracks: 1,
            tracks: {
              items: [track],
            },
            type: 'album',
            uri: `youtube:album:${albumId}`,
          }
        } catch (error) {
          console.error('Error fetching track for fake album:', error)
          // Return empty album with placeholder image
          result = {
            album_type: 'single',
            artists: [],
            available_markets: ['US'],
            external_urls: { spotify: '' },
            href: '',
            id: albumId,
            images: [{
              url: 'https://placehold.co/300x300.png?text=No+Image',
              width: 300,
              height: 300,
            }],
            name: 'Unknown',
            release_date: new Date().getFullYear().toString(),
            release_date_precision: 'year',
            total_tracks: 0,
            tracks: { items: [] },
            type: 'album',
            uri: `youtube:album:${albumId}`,
          }
        }
      } else {
        try {
          const album = await yt.music.getAlbum(albumId)

          const albumHeader: any = album.header
          const items: any[] = Array.from(album.contents || [])

          const headerThumbnail = albumHeader?.thumbnail
          let imagesArray: any[] = []

          if (Array.isArray(headerThumbnail)) {
            imagesArray = headerThumbnail.map((t: any) => ({
              url: t.url,
              width: t.width || 0,
              height: t.height || 0,
            }))
              .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
          } else if (headerThumbnail?.thumbnails) {
            imagesArray = headerThumbnail.thumbnails.map((t: any) => ({
              url: t.url,
              width: t.width || 0,
              height: t.height || 0,
            }))
              .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
          } else if (headerThumbnail?.contents) {
            imagesArray = headerThumbnail.contents.map((t: any) => ({
              url: t.url,
              width: t.width || 0,
              height: t.height || 0,
            }))
              .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
          }

          if (imagesArray.length === 0 && items[0]?.thumbnail) {
            const trackThumbnail = items[0].thumbnail
            if (Array.isArray(trackThumbnail)) {
              imagesArray = trackThumbnail.map((t: any) => ({
                url: t.url,
                width: t.width || 0,
                height: t.height || 0,
              }))
                .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
            } else if (trackThumbnail?.thumbnails) {
              imagesArray = trackThumbnail.thumbnails.map((t: any) => ({
                url: t.url,
                width: t.width || 0,
                height: t.height || 0,
              }))
                .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
            }
          }

          // Ensure at least one placeholder image
          if (imagesArray.length === 0) {
            imagesArray = [{
              url: 'https://placehold.co/300x300.png?text=Album',
              width: 300,
              height: 300,
            }]
          }

          const artists: any[] = []
          if (albumHeader?.strapline_text_one) {
            const strapline = albumHeader.strapline_text_one
            const artistName = strapline.text || ''
            const artistId = strapline.runs?.[0]?.endpoint?.payload?.browseId ||
              strapline.endpoint?.payload?.browseId || ''

            if (artistName) {
              artists.push({
                external_urls: { spotify: '' },
                href: '',
                id: artistId,
                name: artistName,
                type: 'artist' as const,
                uri: `youtube:artist:${artistId}`,
              })
            }
          }

          const subtitleText = albumHeader?.subtitle?.text || ''
          const yearMatch = subtitleText.match(/\d{4}/)
          const releaseYear = yearMatch ? yearMatch[0] : new Date().getFullYear().toString()

          result = {
            album_type: 'album',
            artists: artists,
            available_markets: ['US'],
            external_urls: { spotify: '' },
            href: '',
            id: albumId,
            images: imagesArray,
            name: albumHeader?.title?.text || 'Unknown Album',
            release_date: releaseYear,
            release_date_precision: 'year',
            total_tracks: items.length,
            tracks: {
              items: items.map((item: any) => {
                let trackArtists: any[] = []

                // YouTube Music stores artists in the `authors` field
                if (item.authors && Array.isArray(item.authors) && item.authors.length > 0) {
                  trackArtists = item.authors.map((author: any) => ({
                    name: author.name || '',
                    id: author.id || author.channel_id || '',
                    channel_id: author.id || author.channel_id || '',
                  }))
                }
                else if (item.artists && Array.isArray(item.artists) && item.artists.length > 0) {
                  trackArtists = item.artists.map((artist: any) => {
                    let artistName = ''
                    if (typeof artist.name === 'string') {
                      artistName = artist.name
                    } else if (artist.name?.text) {
                      artistName = artist.name.text
                    } else if (artist.name?.runs?.[0]?.text) {
                      artistName = artist.name.runs[0].text
                    }

                    return {
                      name: artistName,
                      id: artist.channel_id || artist.id || '',
                      channel_id: artist.channel_id || artist.id || '',
                    }
                  })
                }
                else if (item.flex_columns && Array.isArray(item.flex_columns) && item.flex_columns.length > 1) {
                  const artistColumn = item.flex_columns[1]
                  if (artistColumn?.title?.runs) {
                    artistColumn.title.runs.forEach((run: any) => {
                      if (run.navigation_endpoint?.browse_endpoint?.browse_id) {
                        trackArtists.push({
                          name: run.text || '',
                          id: run.navigation_endpoint.browse_endpoint.browse_id,
                          channel_id: run.navigation_endpoint.browse_endpoint.browse_id,
                        })
                      }
                    })
                  }
                }

                if (trackArtists.length === 0) {
                  trackArtists = artists
                }

                return convertYouTubeTrackToSpotify({
                  id: item.id,
                  video_id: item.id,
                  title: item.title,
                  artists: trackArtists,
                  duration: item.duration,
                  thumbnails: item.thumbnail,
                })
              }),
            },
            type: 'album',
            uri: `youtube:album:${albumId}`,
          }
        } catch (error) {
          console.error('Error fetching album:', error)
          // Return fallback album with placeholder image
          result = {
            album_type: 'album',
            artists: [],
            available_markets: ['US'],
            external_urls: { spotify: '' },
            href: '',
            id: albumId,
            images: [{
              url: 'https://placehold.co/300x300.png?text=Album+Not+Found',
              width: 300,
              height: 300,
            }],
            name: 'Album Not Found',
            release_date: new Date().getFullYear().toString(),
            release_date_precision: 'year',
            total_tracks: 0,
            tracks: { items: [] },
            type: 'album',
            uri: `youtube:album:${albumId}`,
          }
        }
      }
    } else if (endpoint.match(/^\/?tracks\/(.+)/)) {
      const parts = endpoint.split('/')
      const trackId = parts[parts.length - 1].split('?')[0]
      console.log(`Fetching track info for ID: ${trackId}`)
      const info = await yt.music.getInfo(trackId)
      const format = info.streaming_data?.formats?.[0]
      console.log(info.streaming_data?.dash_manifest_url)
      const playableUrl = await format?.decipher(yt.session.player)

      console.log(playableUrl)

      // Extract metadata
      const title = info.basic_info?.title || ''
      const thumbnails = info.basic_info?.thumbnail || []
      const duration = info.basic_info?.duration || 0

      // Get artist info from the appropriate location
      let artists: any[] = []
      if (info.basic_info?.channel) {
        artists = [{
          name: info.basic_info.channel.name || info.basic_info.author || '',
          id: info.basic_info.channel.id || info.basic_info.channel_id || '',
          channel_id: info.basic_info.channel.id || info.basic_info.channel_id || '',
        }]
      } else if (info.basic_info?.author) {
        artists = [{
          name: info.basic_info.author,
          id: info.basic_info.channel_id || '',
          channel_id: info.basic_info.channel_id || '',
        }]
      }

      result = convertYouTubeTrackToSpotify({
        id: trackId,
        video_id: trackId,
        title: title,
        artists: artists,
        duration: { seconds: duration },
        thumbnails: (Array.isArray(thumbnails) ? thumbnails : (thumbnails as any)?.thumbnails) || [],
      })
    } else if (endpoint.match(/^\/?artists\/(.+)\/albums/)) {
      const parts = endpoint.split('/')
      const artistId = parts[parts.length - 2]

      const artist = await yt.music.getArtist(artistId)

      // Get both Albums and Singles sections
      const albumsSection = artist.sections?.find((s: any) => {
        const titleText = ((s.header?.title?.text || s.title?.text || s.title) || '').toLowerCase()
        return titleText.includes('album')
      })

      const singlesSection = artist.sections?.find((s: any) => {
        const titleText = ((s.header?.title?.text || s.title?.text || s.title) || '').toLowerCase()
        return titleText.includes('single') || titleText.includes('ep')
      })

      const albums = [...(albumsSection?.contents || []), ...(singlesSection?.contents || [])]

      result = {
        items: albums.map((album: any) =>
          convertYouTubeAlbumToSpotify({
            id: album.id,
            title: album.title?.text || album.title || '',
            artists: album.artists || [],
            thumbnail: album.thumbnail,
            year: album.year,
          })
        ),
      }
    } else if (endpoint.match(/^\/?artists\/(.+)\/top-tracks/)) {
      const parts = endpoint.split('/')
      const artistId = parts[parts.length - 2]
      const artist = await yt.music.getArtist(artistId)

      // Get artist name for search
      const artistHeader: any = artist.header
      const artistName = artistHeader?.title?.text || artistHeader?.title || 'Unknown Artist'

      // Since YouTube Music no longer provides a dedicated songs section on artist pages,
      // we search for the artist's songs to get top tracks
      const searchResult = await yt.music.search(`${artistName}`, { type: 'song' })

      // Extract songs from search results
      let songs: any[] = []
      if (searchResult.contents) {
        searchResult.contents.forEach((section: any) => {
          if (section.type === 'MusicShelf' && section.contents) {
            songs.push(...section.contents)
          }
        })
      }

      // Take top 10 songs
      songs = songs.slice(0, 10)

      result = {
        tracks: songs.map((song: any) => {
          // Extract video ID
          const videoId = song.id || ''

          // Extract title
          let title = ''
          if (typeof song.title === 'string') {
            title = song.title
          } else if (song.title?.text) {
            title = song.title.text
          } else if (song.title?.runs?.[0]?.text) {
            title = song.title.runs[0].text
          }

          // Extract artists
          const artists = (song.artists || []).map((artist: any) => ({
            name: artist.name || '',
            id: artist.id || artist.channel_id || '',
            channel_id: artist.id || artist.channel_id || '',
          }))

          // Get thumbnails
          const thumbnails = song.thumbnails || song.thumbnail?.thumbnails || song.thumbnail?.contents || []

          return convertYouTubeTrackToSpotify({
            id: videoId,
            video_id: videoId,
            title: title,
            artists: artists,
            duration: song.duration,
            thumbnails: thumbnails,
          })
        }),
      }

    } else if (endpoint.match(/^\/?artists\/(.+)/)) {
      const parts = endpoint.split('/')
      const artistId = parts[parts.length - 1].split('?')[0]
      const artist = await yt.music.getArtist(artistId)

      // Try to find thumbnails in different locations
      const artistHeader: any = artist.header
      const artistName = artistHeader?.title?.text || artistHeader?.title || 'Unknown Artist'

      // Check multiple possible locations for thumbnails
      let thumbnails: any[] = []

      // 1. Check header.thumbnail or header.thumbnails
      if (artistHeader?.thumbnail?.thumbnails) {
        thumbnails = artistHeader.thumbnail.thumbnails
      } else if (artistHeader?.thumbnails) {
        thumbnails = artistHeader.thumbnails
      }

      // 2. Check top-level  
      if (thumbnails.length === 0 && (artist as any).thumbnail?.thumbnails) {
        thumbnails = (artist as any).thumbnail.thumbnails
      }

      // 3. Check top-level thumbnails
      if (thumbnails.length === 0 && (artist as any).thumbnails) {
        thumbnails = (artist as any).thumbnails
      }
      // If still no thumbnails, search for the artist to get thumbnails and subscriber info
      let searchResultArtist: any = null
      if (thumbnails.length === 0) {
        try {
          const searchResult = await yt.music.search(artistName, { type: 'artist' })
          const firstArtist = searchResult.artists?.contents?.[0]
          if (firstArtist?.thumbnails || firstArtist?.thumbnail) {
            thumbnails = firstArtist.thumbnails || firstArtist.thumbnail
          }
          searchResultArtist = firstArtist
        } catch (searchError) {
          console.error('Error searching for artist thumbnails:', searchError)
        }
      }

      // console.log(thumbnails)
      // If we still don't have subscriber info, search specifically for it
      if (!searchResultArtist) {
        try {
          const searchResult = await yt.music.search(artistName, { type: 'artist' })
          searchResultArtist = searchResult.artists?.contents?.[0]
        } catch (searchError) {
          console.error('Error searching for artist info:', searchError)
        }
      }

      // Extract subscriber/monthly audience count from search result subtitle
      let subscriberText = '0'
      if (searchResultArtist?.subtitle?.text) {
        const match = searchResultArtist.subtitle.text.match(/([\d.]+[MK]?)\s+monthly audience/i)
        if (match) {
          subscriberText = match[1]
        }
      }

      const subscriberCount = subscriberText
        || artistHeader?.subscriber_count?.text
        || artistHeader?.subscriptionButton?.subscribeButtonRenderer?.subscriberCountText?.text
        || artistHeader?.subscription_button?.subscriber_count_text?.text
        || (artist as any).subscribers
        || searchResultArtist?.subscribers
        || '0'


      result = convertYouTubeArtistToSpotify({
        id: artistId,
        channel_id: artistId,
        name: artistName,
        thumbnails: thumbnails,
        subscribers: subscriberCount,
      })

    } else if (endpoint.startsWith('artist_overview')) {
      try {
        // Extract artist ID from query parameter
        const url = new URL(`http://dummy.com/${endpoint}`)
        const artistId = url.searchParams.get('id') || ''

        if (!artistId) {
          console.warn('No artist ID provided for artist_overview')
          return {
            data: {
              artist: {
                relatedContent: {
                  featuring: { items: [] },
                  discoveredOn: { items: [] },
                  relatedArtists: { items: [] },
                },
                visuals: { gallery: { items: [] } },
              },
            },
          } as T
        }

        const artist = await yt.music.getArtist(artistId)

        // Extract related artists (Fans might also like)
        const relatedArtistsSection = artist.sections?.find((s: any) => {
          const title = (s.header?.title?.text || s.title?.text || s.title || '').toLowerCase()
          return title.includes('fans') || title.includes('similar') || title.includes('also like') || title.includes('you might also like')
        })

        const relatedArtists = (relatedArtistsSection?.contents || []).map((item: any) => {
          // Check if thumbnail is already an array or if it's nested
          const thumbnails = Array.isArray(item.thumbnail)
            ? item.thumbnail
            : (item.thumbnail?.thumbnails || item.thumbnails || [])
          const sources = thumbnails.length > 0
            ? thumbnails.map((t: any) => ({ url: t.url, width: t.width, height: t.height }))
              .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
            : [{ url: 'https://placehold.co/300x300.png?text=No+Artist+Image', width: 300, height: 300 }]

          return {
            id: item.id || item.browseId || item.endpoint?.browseEndpoint?.browseId || '',
            profile: {
              name: item.title?.text || item.title || item.name || item.text || '',
            },
            visuals: {
              avatarImage: {
                sources
              },
            },
          }
        })

        // Extract playlists from various sections
        const playlistSections = artist.sections?.filter((s: any) => {
          const title = (s.header?.title?.text || s.title?.text || s.title || '').toLowerCase()
          return title.includes('playlist') || title.includes('appear') || title.includes('featuring') || title.includes('featured')
        }) || []

        const featuringPlaylists: any[] = []
        const discoveredOnPlaylists: any[] = []

        playlistSections.forEach((section: any) => {
          const sectionTitle = (section.header?.title?.text || section.title?.text || section.title || '').toLowerCase()
          const playlists = (section.contents || []).map((item: any) => {
            // Check if thumbnail is already an array or if it's nested
            const thumbnails = Array.isArray(item.thumbnail)
              ? item.thumbnail
              : (item.thumbnail?.thumbnails || item.thumbnails || [])
            const sources = thumbnails.length > 0
              ? thumbnails.map((t: any) => ({ url: t.url, width: t.width, height: t.height }))
                .sort((a, b) => (b.width * b.height) - (a.width * a.height)) // Sort largest first
              : [{ url: 'https://placehold.co/300x300.png?text=No+Image', width: 300, height: 300 }]

            return {
              id: item.id || item.playlistId || item.endpoint?.browseEndpoint?.browseId || '',
              name: item.title?.text || item.title || item.text || '',
              description: item.description?.text || item.description || item.subtitle?.text || item.subtitle || '',
              images: {
                items: [{
                  sources
                }],
              },
            }
          })

          if (sectionTitle.includes('appear') || sectionTitle.includes('featuring') || sectionTitle.includes('featured')) {
            featuringPlaylists.push(...playlists)
          } else {
            discoveredOnPlaylists.push(...playlists)
          }
        })

        result = {
          data: {
            artist: {
              relatedContent: {
                featuring: { items: featuringPlaylists },
                discoveredOn: { items: discoveredOnPlaylists },
                relatedArtists: { items: relatedArtists },
              },
              visuals: {
                gallery: { items: [] },
              },
            },
          },
        }
      } catch (overviewError) {
        console.error('Artist overview error:', overviewError)
        return {
          data: {
            artist: {
              relatedContent: {
                featuring: { items: [] },
                discoveredOn: { items: [] },
                relatedArtists: { items: [] },
              },
              visuals: { gallery: { items: [] } },
            },
          },
        } as T
      }
    }

    // globalCache.set(cacheKey, result)
    return result as T
  } catch (error) {
    console.error('YouTube fetch error:', error)

    if (endpoint.match(/^\/?artists\/.+\/albums/)) {
      return { items: [] } as T
    } else if (endpoint.match(/^\/?artists\/.+\/top-tracks/)) {
      return { tracks: [] } as T
    } else if (endpoint.match(/^\/?artists\//)) {
      const parts = endpoint.split('/')
      const artistId = parts[parts.length - 1].split('?')[0]
      return {
        external_urls: { spotify: '' },
        followers: { href: '', total: 0 },
        genres: [],
        href: '',
        id: artistId,
        images: [
          {
            url: 'https://placehold.co/300x300.png?text=No+Artist+Image',
            height: 300,
            width: 300,
          },
        ],
        name: 'Artist Not Found',
        popularity: 0,
        type: 'artist',
        uri: `youtube:artist:${artistId}`,
      } as T
    } else if (endpoint.match(/^\/?albums\//)) {
      const parts = endpoint.split('/')
      const albumId = parts[parts.length - 1].split('?')[0]
      return {
        album_type: 'album',
        artists: [],
        available_markets: ['US'],
        external_urls: { spotify: '' },
        href: '',
        id: albumId,
        images: [],
        name: 'Album Not Found',
        release_date: new Date().toISOString().split('T')[0],
        release_date_precision: 'day',
        total_tracks: 0,
        tracks: { items: [] },
        type: 'album',
        uri: `youtube:album:${albumId}`,
      } as T
    } else if (endpoint.match(/^\/?tracks\//)) {
      const parts = endpoint.split('/')
      const trackId = parts[parts.length - 1].split('?')[0]
      return {
        album: {
          album_type: 'single',
          artists: [],
          available_markets: ['US'],
          external_urls: { spotify: '' },
          href: '',
          id: '',
          images: [],
          name: 'Unknown Album',
          release_date: new Date().toISOString().split('T')[0],
          release_date_precision: 'day',
          total_tracks: 1,
          tracks: { items: [] },
          type: 'album',
          uri: '',
        },
        artists: [],
        available_markets: ['US'],
        disc_number: 1,
        duration_ms: 0,
        explicit: false,
        external_ids: { isrc: '' },
        external_urls: { spotify: '' },
        href: '',
        id: trackId,
        is_local: false,
        is_playable: false,
        name: 'Track Not Found',
        plays: 0,
        popularity: 0,
        preview_url: '',
        track_number: 1,
        type: 'track',
        uri: `youtube:track:${trackId}`,
      } as T
    } else if (endpoint.startsWith('search')) {
      return {
        tracks: { items: [] },
        artists: { items: [] },
        albums: { items: [] },
        playlists: { items: [] },
      } as T
    }

    return {} as T
  }
}

export async function youtubeExternalFetch<T = any>(
  endpoint: string,
  options?: any,
): Promise<T> {
  // For now, we'll use the same implementation
  // We can add external YouTube API calls here if needed
  return youtubeFetch<T>(endpoint, options)
}
