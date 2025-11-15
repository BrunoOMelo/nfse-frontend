type NiceWavesOptions = {
  fills: string[]
  flowRate: number
  randomFlowRate: number
  swayRate: number
  randomSwayRate: number
  swayVelocity: number
  wavelength: number
  randomWavelength: number
  complexity: number
  randomHeight: number
  curviness: number
  offset: number
  randomOffset: number
}

type WaveRuntime = {
  cancel(): void
}

type MountTarget = HTMLElement | string | null | undefined

type WavesApi = {
  mount(target?: MountTarget): WaveRuntime
}

const defaultOptions: NiceWavesOptions = {
  fills: [
    'rgba(0, 0, 0, 0.65)',
    'rgba(0, 0, 0, 0.6)',
    'rgba(0, 0, 0, 0.5)',
  ],
  flowRate: 1,
  randomFlowRate: 0,
  swayRate: 3.11,
  randomSwayRate: 0,
  swayVelocity: 0.5,
  wavelength: 13,
  randomWavelength: 0,
  complexity: 6,
  randomHeight: 0.4,
  curviness: 1,
  offset: 0.42,
  randomOffset: 0,
}

const styleId = 'nice-waves-style'

function ensureStyle() {
  if (typeof document === 'undefined') {
    return
  }
  if (document.getElementById(styleId)) {
    return
  }
  const style = document.createElement('style')
  style.id = styleId
  style.textContent = `
    .nice-waves-host {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }
    .nice-waves-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
    }
  `
  document.head.appendChild(style)
}

function resolveTarget(target: MountTarget): HTMLElement | null {
  if (typeof document === 'undefined') {
    return null
  }
  if (!target) {
    return document.body
  }
  if (typeof target === 'string') {
    return document.querySelector(target)
  }
  return target
}

function createCanvasHost(container: HTMLElement) {
  const host = document.createElement('div')
  host.className = 'nice-waves-host'
  const canvas = document.createElement('canvas')
  canvas.className = 'nice-waves-canvas'
  host.appendChild(canvas)
  container.appendChild(host)
  return { host, canvas }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function mergeOptions(options?: Partial<NiceWavesOptions>): NiceWavesOptions {
  if (!options) {
    return { ...defaultOptions }
  }
  return {
    ...defaultOptions,
    ...options,
    fills: options.fills && options.fills.length > 0 ? options.fills : defaultOptions.fills,
  }
}

function randomize(base: number, amount: number) {
  if (amount === 0) {
    return base
  }
  const variance = (Math.random() * 2 - 1) * amount
  return base * (1 + variance)
}

function createWaves(options?: Partial<NiceWavesOptions>): WavesApi {
  const merged = mergeOptions(options)

  return {
    mount(target?: MountTarget): WaveRuntime {
      if (typeof window === 'undefined') {
        return { cancel: () => undefined }
      }
      ensureStyle()
      const container = resolveTarget(target)
      if (!container) {
        throw new Error('Target não encontrado para renderizar nice-waves')
      }
      const { host, canvas } = createCanvasHost(container)
      const context = canvas.getContext('2d')
      if (!context) {
        container.removeChild(host)
        return { cancel: () => undefined }
      }

      let animationFrame = 0
      let time = 0
      const waveLayers = merged.fills.map((fill, index) => {
        const baseOffset = index * merged.offset * Math.PI * 2
        const randomizedOffset = baseOffset + (Math.random() * 2 - 1) * merged.randomOffset * Math.PI * 2
        return {
          fill,
          flowRate: randomize(merged.flowRate, merged.randomFlowRate),
          swayRate: randomize(merged.swayRate, merged.randomSwayRate),
          wavelengthFactor: randomize(1, merged.randomWavelength),
          amplitudeFactor: 1 - Math.random() * merged.randomHeight,
          baseOffset: randomizedOffset,
        }
      })

      const resizeObserver = new ResizeObserver(() => {
        canvas.width = host.clientWidth
        canvas.height = host.clientHeight
      })
      resizeObserver.observe(host)
      canvas.width = host.clientWidth
      canvas.height = host.clientHeight

      let lastTimestamp = performance.now()

      const draw = (timestamp: number) => {
        const delta = (timestamp - lastTimestamp) / 1000
        lastTimestamp = timestamp
        time += delta

        const width = canvas.width
        const height = canvas.height
        context.clearRect(0, 0, width, height)
        const baseAmplitude = height * 0.25 * clamp(merged.curviness, 0.2, 2)
        const complexityFactor = clamp(merged.complexity, 1, 10)
        const baseLine = height * 0.65

        waveLayers.forEach((layer, index) => {
          const amplitude = baseAmplitude * layer.amplitudeFactor * (1 - index * 0.12)
          const flowPhase = time * layer.flowRate
          const swayPhase = time * layer.swayRate
          const effectiveWavelength = clamp(merged.wavelength, 1, 20) * layer.wavelengthFactor
          const wavelengthPx = width / effectiveWavelength
          const step = Math.max(2, width / (complexityFactor * 24))

          context.beginPath()
          context.moveTo(0, height)

          for (let x = 0; x <= width; x += step) {
            const progress = x / wavelengthPx
            const angle = progress * Math.PI * 2 * complexityFactor + flowPhase + layer.baseOffset
            const sway = Math.sin(swayPhase + progress) * merged.swayVelocity
            const y = baseLine + Math.sin(angle) * amplitude * (1 - merged.swayVelocity) + sway * amplitude
            context.lineTo(x, y)
          }

          context.lineTo(width, height)
          context.closePath()
          context.fillStyle = layer.fill
          context.fill()
        })

        animationFrame = window.requestAnimationFrame(draw)
      }

      animationFrame = window.requestAnimationFrame((ts) => {
        lastTimestamp = ts
        draw(ts)
      })

      return {
        cancel() {
          window.cancelAnimationFrame(animationFrame)
          resizeObserver.disconnect()
          container.removeChild(host)
        },
      }
    },
  }
}

export { createWaves as waves }
