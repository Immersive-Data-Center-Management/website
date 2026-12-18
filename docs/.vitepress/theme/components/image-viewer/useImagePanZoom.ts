import { computed, onBeforeUnmount, ref, type Ref } from 'vue'
import type { PanzoomObject } from '@panzoom/panzoom'

type SafariGestureEvent = Event & {
  scale: number
  clientX?: number
  clientY?: number
}

export function useImagePanZoom(
  viewport: Ref<HTMLElement | undefined>,
  surface: Ref<HTMLElement | undefined>,
  image: Ref<HTMLImageElement | undefined>,
) {
  const scale = ref(1)
  const ready = ref(false)
  const error = ref('')
  const maxScale = 8
  let panzoom: PanzoomObject | undefined
  let observer: ResizeObserver | undefined
  let initializing = false
  let disposed = false
  let fittedWidth = 0
  let fittedHeight = 0
  let gestureScale = 1
  let gestureActive = false
  const pointers = new Map<number, PointerEvent>()

  function clampPosition(x: number, y: number) {
    const canvas = viewport.value
    const zoom = panzoom?.getScale() ?? 1
    const limitX = canvas
      ? Math.max(0, (fittedWidth * zoom - canvas.clientWidth) / 2) / zoom
      : 0
    const limitY = canvas
      ? Math.max(0, (fittedHeight * zoom - canvas.clientHeight) / 2) / zoom
      : 0
    return {
      x: Math.max(-limitX, Math.min(limitX, x)),
      y: Math.max(-limitY, Math.min(limitY, y)),
    }
  }

  function panBy(x: number, y: number) {
    if (!panzoom) return
    const current = panzoom.getPan()
    const target = clampPosition(current.x + x, current.y + y)
    panzoom.pan(target.x, target.y, { animate: false })
  }

  function constrainPan() {
    if (!panzoom) return
    const current = panzoom.getPan()
    const target = clampPosition(current.x, current.y)
    if (target.x !== current.x || target.y !== current.y) {
      panzoom.pan(target.x, target.y, { animate: false })
    }
  }

  function zoomToPoint(
    zoom: number,
    point: { clientX: number; clientY: number },
  ) {
    panzoom?.zoomToPoint(Math.max(1, Math.min(maxScale, zoom)), point)
    // Panzoom schedules rendering with requestAnimationFrame. Normalize its
    // focal adjustment synchronously, before any of those frames can paint.
    constrainPan()
  }

  function sizeImage() {
    const canvas = viewport.value
    const img = image.value
    if (!canvas || !img?.naturalWidth || !img.naturalHeight) return
    const padding = canvas.clientWidth <= 640 ? 16 : 40
    const fit = Math.min(
      Math.max(1, canvas.clientWidth - padding) / img.naturalWidth,
      Math.max(1, canvas.clientHeight - padding) / img.naturalHeight,
    )
    fittedWidth = img.naturalWidth * fit
    fittedHeight = img.naturalHeight * fit
    img.style.width = `${fittedWidth}px`
    img.style.height = `${fittedHeight}px`
    // Redraw at the current zoom and clamp movement to the resized viewport.
    panzoom?.zoom(panzoom.getScale(), { animate: false })
    constrainPan()
  }

  async function initialize() {
    if (disposed || initializing || panzoom || !image.value?.naturalWidth)
      return
    initializing = true
    try {
      const { default: Panzoom } = await import('@panzoom/panzoom')
      const canvas = viewport.value
      const element = surface.value
      if (disposed || !canvas || !element) return
      sizeImage()
      panzoom = Panzoom(element, {
        canvas: true,
        noBind: true,
        minScale: 1,
        maxScale,
        step: 0.25,
        cursor: 'grab',
        setTransform(elem, values) {
          if (disposed) return
          // Use current values: several pointer events can queue within one frame.
          const currentScale = panzoom?.getScale() ?? values.scale
          const currentPan = panzoom?.getPan() ?? values
          // Input handlers own constraints; rendering never changes Panzoom state.
          elem.style.transform = `scale(${currentScale}) translate(${currentPan.x}px, ${currentPan.y}px)`
          scale.value = currentScale
        },
      })
      canvas.addEventListener('pointerdown', onPointerDown)
      document.addEventListener('pointermove', onPointerMove)
      document.addEventListener('pointerup', onPointerUp)
      document.addEventListener('pointercancel', onPointerUp)
      canvas.addEventListener('wheel', onWheel, { passive: false })
      canvas.addEventListener('gesturestart', onGestureStart, {
        passive: false,
      })
      canvas.addEventListener('gesturechange', onGestureChange, {
        passive: false,
      })
      canvas.addEventListener('gestureend', onGestureEnd, { passive: false })
      observer = new ResizeObserver(sizeImage)
      observer.observe(canvas)
      ready.value = true
    } catch {
      error.value =
        'Unable to load the image viewer. Please close it and try again.'
    } finally {
      initializing = false
    }
  }

  function fit() {
    sizeImage()
    panzoom?.reset({ animate: false })
  }

  function zoomIn() {
    panzoom?.zoomIn({ animate: false })
    constrainPan()
  }
  function zoomOut() {
    panzoom?.zoomOut({ animate: false })
    constrainPan()
  }

  function midpoint() {
    const points = [...pointers.values()]
    return {
      x: points.reduce((sum, point) => sum + point.clientX, 0) / points.length,
      y: points.reduce((sum, point) => sum + point.clientY, 0) / points.length,
    }
  }

  function onPointerDown(event: PointerEvent) {
    if (!panzoom || event.button !== 0 || pointers.size >= 2) return
    if (pointers.size === 1) {
      // Single-pointer movement is handled below. Refresh its coordinates in
      // Panzoom before the second pointer establishes a pinch's starting point.
      panzoom.handleDown([...pointers.values()][0])
    }
    pointers.set(event.pointerId, event)
    viewport.value?.setPointerCapture(event.pointerId)
    panzoom.handleDown(event)
    if (viewport.value) viewport.value.style.cursor = 'grabbing'
  }

  function onPointerMove(event: PointerEvent) {
    if (!panzoom || !pointers.has(event.pointerId)) return
    const previousMidpoint = midpoint()
    const previousScale = panzoom.getScale()
    pointers.set(event.pointerId, event)
    const currentMidpoint = midpoint()
    if (pointers.size > 1) {
      panzoom.handleMove(event)
      // Keep Panzoom's focal zoom, then add movement of the pinch midpoint.
      // Panzoom's built-in pinchAndPan option replaces that focal adjustment.
      panBy(
        (currentMidpoint.x - previousMidpoint.x) / previousScale,
        (currentMidpoint.y - previousMidpoint.y) / previousScale,
      )
    } else {
      // Clamp each input delta before Panzoom receives it. Reversing direction
      // at an edge responds immediately instead of accumulating drag overshoot.
      panBy(
        (currentMidpoint.x - previousMidpoint.x) / previousScale,
        (currentMidpoint.y - previousMidpoint.y) / previousScale,
      )
    }
  }

  function onPointerUp(event: PointerEvent) {
    if (!panzoom || !pointers.has(event.pointerId)) return
    panzoom.handleUp(event)
    pointers.delete(event.pointerId)
    if (pointers.size === 1) {
      // Continue dragging with the remaining finger after a pinch ends.
      panzoom.handleDown([...pointers.values()][0])
    }
    if (!pointers.size && viewport.value) viewport.value.style.cursor = 'grab'
  }

  function onWheel(event: WheelEvent) {
    if (!panzoom || !viewport.value) return
    event.preventDefault()
    if (gestureActive) return
    const unit =
      event.deltaMode === 1
        ? 16
        : event.deltaMode === 2
          ? viewport.value.clientHeight
          : 1
    if (event.ctrlKey || event.metaKey) {
      // Trackpad pinch is exposed as Ctrl+wheel in Chromium and Firefox.
      const delta = Math.max(-200, Math.min(200, event.deltaY * unit))
      zoomToPoint(panzoom.getScale() * Math.exp(-delta * 0.002), event)
    } else {
      const zoom = panzoom.getScale()
      panBy((-event.deltaX * unit) / zoom, (-event.deltaY * unit) / zoom)
    }
  }

  function onGestureStart(event: Event) {
    event.preventDefault()
    // iOS also emits gesture events for touch; pointer handlers own those.
    if (pointers.size) return
    gestureActive = true
    gestureScale = panzoom?.getScale() ?? 1
  }

  function onGestureChange(event: Event) {
    event.preventDefault()
    if (!gestureActive || pointers.size) return
    const gesture = event as SafariGestureEvent
    const bounds = viewport.value?.getBoundingClientRect()
    if (!panzoom || !bounds) return
    zoomToPoint(gestureScale * gesture.scale, {
      clientX: gesture.clientX ?? bounds.left + bounds.width / 2,
      clientY: gesture.clientY ?? bounds.top + bounds.height / 2,
    })
  }

  function onGestureEnd(event: Event) {
    event.preventDefault()
    gestureActive = false
  }

  function onKeydown(event: KeyboardEvent) {
    if (!panzoom || event.ctrlKey || event.metaKey || event.altKey) return
    const movement: Record<string, [number, number]> = {
      ArrowLeft: [60, 0],
      ArrowRight: [-60, 0],
      ArrowUp: [0, 60],
      ArrowDown: [0, -60],
    }
    if (event.key === '+' || event.key === '=') zoomIn()
    else if (event.key === '-') zoomOut()
    else if (event.key === '0') fit()
    else if (movement[event.key]) {
      const [x, y] = movement[event.key]
      panBy(x / panzoom.getScale(), y / panzoom.getScale())
    } else return
    event.preventDefault()
  }

  onBeforeUnmount(() => {
    disposed = true
    observer?.disconnect()
    const canvas = viewport.value
    canvas?.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerup', onPointerUp)
    document.removeEventListener('pointercancel', onPointerUp)
    pointers.clear()
    canvas?.removeEventListener('wheel', onWheel)
    canvas?.removeEventListener('gesturestart', onGestureStart)
    canvas?.removeEventListener('gesturechange', onGestureChange)
    canvas?.removeEventListener('gestureend', onGestureEnd)
    panzoom?.destroy()
    panzoom?.resetStyle()
  })

  return {
    ready,
    error,
    initialize,
    fit,
    zoomIn,
    zoomOut,
    onKeydown,
    percentage: computed(() => Math.round(scale.value * 100)),
    canZoomIn: computed(() => ready.value && scale.value < maxScale - 0.001),
    canZoomOut: computed(() => ready.value && scale.value > 1.001),
  }
}
