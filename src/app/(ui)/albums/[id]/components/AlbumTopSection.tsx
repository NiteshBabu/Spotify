'use client'

import AlbumNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/AlbumNodeContextMenu'
import { IAlbum } from '@/interfaces/albums'
import { ISimpleArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { cn, formatDurationHuman } from '@/lib/utils'
import { EllipsisIcon } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AlbumPlayButton } from './AlbumPlayButton'
import { AlbumSaveUnsave } from './AlbumSaveUnsave'
import { AlbumShuffleButton } from './AlbumShuffleButton'

interface AlbumTopSectionProps {
  album: IAlbum
  tracks: ITrack[]
}

export function AlbumTopSection({ album, tracks }: AlbumTopSectionProps) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [isSticky, setIsSticky] = useState(false)
  
  const albumImage = album?.images?.[0]?.url || 'https://placehold.co/300x300.png?text=Album'

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSticky(!entry.isIntersecting)
      },
      { threshold: 0 }
    )

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current)
    }

    return () => {
      if (sentinelRef.current) {
        observer.unobserve(sentinelRef.current)
      }
    }
  }, [])

  return (
    <>
      <div className='relative w-full overflow-hidden h-[25rem]'>
        <div
          className='absolute inset-0 bg-cover bg-center brightness-50'
          style={{
            backgroundImage: `url(${albumImage})`,
          }}
        />
        <div className='absolute bottom-0 left-0 right-0 h-32 bg-linear-to-b from-transparent to-background'></div>

        <section className='relative z-10 h-full flex items-end px-4 md:px-8 py-6 md:py-10 space-y-12'>
          <div className='flex gap-4 md:gap-8 items-end'>
            <img
              src={albumImage}
              className='w-32 h-32 md:w-60 md:h-60 rounded-md shadow-[0_8px_8px_rgba(0,0,0,.3)]'
              alt={album.name}
            />

            <div className='flex flex-col justify-end'>
              <p className='uppercase text-xs md:text-sm font-secondary text-neutral-400'>
                {album.album_type}
              </p>

              <h1 className='text-2xl md:text-6xl font-bold mt-1 md:mt-2 font-secondary'>
                {album.name}
              </h1>

              <div className='text-xs md:text-lg text-neutral-300 mt-1'>
                {(album?.artists || []).map((a: ISimpleArtist, index) => (
                  <Link
                    href={`/artists/${a.id}`}
                    className="after:content-[','] last:after:content-[''] text-xs md:text-lg font-semibold font-secondary hover:underline"
                    key={index}>
                    {a.name}
                  </Link>
                ))}{' '}
                • {album.total_tracks} songs •{' '}
                {formatDurationHuman(
                  (album?.tracks?.items || []).reduce(
                    (totalDuration, track) =>
                      totalDuration + (track.duration_ms || 0),
                    0
                  )
                )}{' '}
                • {album.release_date}
              </div>
            </div>
          </div>
        </section>
      </div>

      <div ref={sentinelRef} className='h-px m-0' />
      <section className={cn('px-4 md:px-8 pt-3 md:pt-5 z-50 sticky top-0 transition-colors duration-100', isSticky && 'bg-spotify py-2')}>
        <div className='flex gap-3 md:gap-5 items-center'>
          <AlbumPlayButton tracks={tracks} />
          <AlbumShuffleButton tracks={tracks} />
          <AlbumSaveUnsave albumId={album.id} />
          <AlbumNodeContextMenu item={album} dropdown>
            <EllipsisIcon size={30} />
          </AlbumNodeContextMenu>
        </div>
      </section>
    </>
  )
}
