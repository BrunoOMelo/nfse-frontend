'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

type NiceWavesOptions = Record<string, unknown>

interface NiceWavesBackdropProps {
  options?: NiceWavesOptions
  className?: string
  style?: CSSProperties
  fadeInDuration?: number
  visibleOpacity?: number
  visibleFilter?: string
  hiddenFilter?: string
}

const SCRIPT_SELECTOR = 'script[data-nice-waves="true"]'

declare global {
  interface Window {
    waves?: (options?: NiceWavesOptions) => {
      mount(target?: unknown): { stop?: () => void } | undefined
    }
  }
}

function NiceWavesBackdrop({
  options,
  className,
  style,
  fadeInDuration = 900,
  visibleOpacity = 1,
  visibleFilter = 'blur(0px)',
  hiddenFilter = 'blur(6px)',
}: NiceWavesBackdropProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    let isMounted = true
    let cleanup: (() => void) | undefined
    let detachLoadListener: (() => void) | undefined

    const mountWaves = () => {
      if (!isMounted || !containerRef.current || !window.waves) {
        return
      }
      const instance = window.waves(options ?? {}).mount(containerRef.current)
      requestAnimationFrame(() => {
        if (isMounted) {
          setVisible(true)
        }
      })
      cleanup = () => {
        instance?.stop?.()
        containerRef.current?.replaceChildren()
      }
    }

    if (window.waves) {
      mountWaves()
    } else {
      const existing = document.querySelector<HTMLScriptElement>(SCRIPT_SELECTOR)
      const script = existing ?? document.createElement('script')
      const handleLoad = () => mountWaves()
      if (!existing) {
        script.src = 'https://unpkg.com/nice-waves@latest'
        script.async = true
        script.dataset.niceWaves = 'true'
        script.onload = handleLoad
        document.head.appendChild(script)
        detachLoadListener = () => {
          script.onload = null
        }
      } else {
        existing.addEventListener('load', handleLoad, { once: true })
        detachLoadListener = () => {
          existing.removeEventListener('load', handleLoad)
        }
      }
    }

    return () => {
      isMounted = false
      cleanup?.()
      detachLoadListener?.()
      setVisible(false)
    }
  }, [options, fadeInDuration])

  return (
    <div
      ref={containerRef}
      className={cn('nice-waves-backdrop pointer-events-none', className)}
      style={{
        opacity: visible ? visibleOpacity : 0,
        transition: `opacity ${fadeInDuration}ms ease, filter ${fadeInDuration + 250}ms ease`,
        filter: visible ? visibleFilter : hiddenFilter,
        ...style,
      }}
    />
  )
}

export default NiceWavesBackdrop
