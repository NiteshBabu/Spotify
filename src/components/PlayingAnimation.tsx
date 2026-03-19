'use client'

export function PlayingAnimation({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-end justify-center gap-[2px] h-4 ${className}`}>
      <div className="w-[1px] bg-green-500 rounded-sm animate-playing-bar-1" style={{ height: '4px' }} />
      <div className="w-[1px] bg-green-500 rounded-sm animate-playing-bar-2" style={{ height: '10px' }} />
      <div className="w-[1px] bg-green-500 rounded-sm animate-playing-bar-3" style={{ height: '13px' }} />
      <div className="w-[1px] bg-green-500 rounded-sm animate-playing-bar-5" style={{ height: '20px' }} />
      <div className="w-[1px] bg-green-500 rounded-sm animate-playing-bar-4" style={{ height: '8px' }} />
      <div className="w-[1px] bg-green-500 rounded-sm animate-playing-bar-3" style={{ height: '13px' }} />
      <div className="w-[1px] bg-green-500 rounded-sm animate-playing-bar-1" style={{ height: '9px' }} />
    </div>
  )
}
