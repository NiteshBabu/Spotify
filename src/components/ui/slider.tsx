"use client"

import * as SliderPrimitive from "@radix-ui/react-slider"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import * as React from "react"

import { cn } from "@/lib/utils"

interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  formatValue?: (value: number) => string
}

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ className, formatValue, ...props }, ref) => {
  const [isHovering, setIsHovering] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)
  const value = props.value?.[0] ?? 0

  return (
    <TooltipPrimitive.Provider delayDuration={0}>
      <TooltipPrimitive.Root open={isHovering || isDragging}>
        <SliderPrimitive.Root
          ref={ref}
          className={cn(
            "relative flex w-full touch-none select-none items-center",
            className
          )}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onPointerDown={() => setIsDragging(true)}
          onPointerUp={() => setIsDragging(false)}
          {...props}
        >
          <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-white/20 group-hover:h-1.5 transition-all">
            <SliderPrimitive.Range className="absolute h-full bg-green-500" />
          </SliderPrimitive.Track>
          <TooltipPrimitive.Trigger asChild>
            <SliderPrimitive.Thumb className="block h-3 w-3 rounded-full border border-green-500/50 bg-white shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
          </TooltipPrimitive.Trigger>
        </SliderPrimitive.Root>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side="top"
            className="z-50 overflow-hidden rounded-md bg-zinc-900 px-2 py-1 text-xs text-white shadow-md"
            sideOffset={5}
          >
            {formatValue ? formatValue(value) : value}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
})
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }

