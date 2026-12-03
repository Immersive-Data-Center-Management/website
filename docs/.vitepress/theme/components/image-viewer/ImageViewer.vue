<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import ImageViewerIcon from './ImageViewerIcon.vue'
import { useImagePanZoom } from './useImagePanZoom'

const props = defineProps<{
  src: string
  alt: string
  title: string
  opener?: HTMLButtonElement
}>()
const emit = defineEmits<{ close: [] }>()
const id = useId()
const dialog = ref<HTMLDialogElement>()
const viewport = ref<HTMLElement>()
const surface = ref<HTMLElement>()
const image = ref<HTMLImageElement>()
const {
  ready,
  error,
  initialize,
  fit,
  zoomIn,
  zoomOut,
  onKeydown: onPanKeydown,
  percentage,
  canZoomIn,
  canZoomOut,
} = useImagePanZoom(viewport, surface, image)
let unlockScroll = () => {}
let backdropPressed = false

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Tab') {
    const buttons = dialog.value?.querySelectorAll<HTMLButtonElement>(
      'button:not(:disabled)',
    )
    if (!buttons?.length) return
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  } else {
    onPanKeydown(event)
  }
}

function close() {
  dialog.value?.close()
}

function isBackdrop(event: PointerEvent) {
  const panel = dialog.value
  if (!panel || event.target !== panel) return false
  const bounds = panel.getBoundingClientRect()
  return (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom
  )
}

function onPointerUp(event: PointerEvent) {
  if (backdropPressed && isBackdrop(event)) close()
  backdropPressed = false
}

function onImageLoad() {
  if (dialog.value?.open) void initialize()
}

onMounted(() => {
  const { scrollX, scrollY } = window
  const body = document.body
  const root = document.documentElement
  const previous = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    width: body.style.width,
  }
  const overflow = root.style.overflow
  const gutter = root.style.scrollbarGutter
  root.style.scrollbarGutter = 'stable'
  root.style.overflow = 'hidden'
  Object.assign(body.style, {
    position: 'fixed',
    top: `${-scrollY}px`,
    left: `${-scrollX}px`,
    width: '100%',
  })
  unlockScroll = () => {
    Object.assign(body.style, previous)
    root.style.overflow = overflow
    root.style.scrollbarGutter = gutter
    // The numeric overload follows CSS scroll-behavior. Force an immediate
    // restoration even when the page uses smooth scrolling.
    const scrollBehavior = root.style.getPropertyValue('scroll-behavior')
    const scrollPriority = root.style.getPropertyPriority('scroll-behavior')
    root.style.setProperty('scroll-behavior', 'auto', 'important')
    window.scrollTo(scrollX, scrollY)
    root.style.setProperty('scroll-behavior', scrollBehavior, scrollPriority)
  }
  dialog.value?.showModal()
  if (image.value?.complete) {
    if (image.value.naturalWidth) void initialize()
    else
      error.value =
        'Unable to load this image. Please close the viewer and try again.'
  }
})

onBeforeUnmount(() => {
  dialog.value?.close()
  unlockScroll()
  if (props.opener?.isConnected) props.opener.focus({ preventScroll: true })
})
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="image-viewer"
      :aria-labelledby="`${id}-title`"
      :aria-describedby="`${id}-instructions`"
      @cancel.prevent="close"
      @close="emit('close')"
      @keydown="onKeydown"
      @pointerdown="backdropPressed = isBackdrop($event)"
      @pointerup="onPointerUp"
    >
      <header class="image-viewer__toolbar">
        <h2 :id="`${id}-title`">{{ title }}</h2>
        <div class="image-viewer__actions">
          <!-- Disable controls during loading. At zoom limits, aria-disabled
               keeps the focused button reachable so keyboard shortcuts still work. -->
          <button
            type="button"
            aria-label="Zoom out"
            title="Zoom out (−)"
            :disabled="!ready"
            :aria-disabled="!canZoomOut"
            @click="zoomOut"
          >
            <ImageViewerIcon name="minus" />
          </button>
          <output class="image-viewer__percentage" aria-label="Zoom level"
            >{{ percentage }}%</output
          >
          <button
            type="button"
            aria-label="Zoom in"
            title="Zoom in (+)"
            :disabled="!ready"
            :aria-disabled="!canZoomIn"
            @click="zoomIn"
          >
            <ImageViewerIcon name="plus" />
          </button>
          <button
            type="button"
            aria-label="Fit to screen"
            title="Fit to screen (0)"
            :disabled="!ready"
            @click="fit"
          >
            <ImageViewerIcon name="fit" />
          </button>
          <span class="image-viewer__divider" aria-hidden="true"></span>
          <button
            type="button"
            aria-label="Close image viewer"
            title="Close (Escape)"
            autofocus
            @click="close"
          >
            <ImageViewerIcon name="close" />
          </button>
        </div>
      </header>
      <p :id="`${id}-instructions`" class="image-viewer__sr-only">
        Drag or scroll to move the image. Pinch or hold Control or Command while
        scrolling to zoom. Use plus and minus to zoom, arrow keys to move, 0 to
        fit, and Escape to close.
      </p>
      <div
        ref="viewport"
        class="image-viewer__viewport"
        :aria-busy="!ready && !error"
      >
        <div
          ref="surface"
          class="image-viewer__surface"
          :class="{ 'is-ready': ready }"
        >
          <img
            ref="image"
            :src="src"
            :alt="alt"
            draggable="false"
            @load="onImageLoad"
            @error="
              error =
                'Unable to load this image. Please close the viewer and try again.'
            "
          />
        </div>
        <p v-if="error" class="image-viewer__status" role="alert">
          {{ error }}
        </p>
        <p v-else-if="!ready" class="image-viewer__status" role="status">
          Loading image…
        </p>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.image-viewer {
  position: fixed;
  inset: 0;
  width: calc(100% - 80px);
  height: calc(100dvh - 80px);
  max-width: none;
  max-height: none;
  margin: auto;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-base);
  box-shadow:
    0 2px 6px rgb(0 0 0 / 8%),
    0 12px 32px rgb(0 0 0 / 10%);
}

.image-viewer[open] {
  display: flex;
  flex-direction: column;
}

.image-viewer::backdrop {
  background: rgb(0 0 0 / 20%);
}

.image-viewer__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  flex: none;
  min-height: 55px;
  gap: 4px 16px;
  padding: 7px 12px 7px 20px;
  border-bottom: 1px solid var(--vp-c-border);
}

.image-viewer__toolbar h2 {
  flex: 1 1 120px;
  min-width: 0;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  overflow-wrap: anywhere;
}

.image-viewer__actions {
  display: flex;
  align-items: center;
  flex: none;
  gap: 2px;
  margin-left: auto;
}

.image-viewer__actions button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.image-viewer__actions button:hover:enabled:not([aria-disabled='true']) {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.image-viewer__actions button:disabled,
.image-viewer__actions button[aria-disabled='true'] {
  opacity: 0.4;
  cursor: default;
}

.image-viewer__actions button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.image-viewer__percentage {
  min-width: 52px;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.image-viewer__divider {
  width: 1px;
  height: 20px;
  margin: 0 2px;
  background: var(--vp-c-border);
}

.image-viewer__viewport {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  touch-action: none;
  overscroll-behavior: contain;
}

.image-viewer__surface {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  visibility: hidden;
  touch-action: none;
}

.image-viewer__surface.is-ready {
  visibility: visible;
}

.image-viewer__surface img {
  display: block;
  flex: none;
  max-width: none;
  margin: 0;
  pointer-events: none;
  user-select: none;
}

.image-viewer__status {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 24px;
  font-size: 14px;
  text-align: center;
}

.image-viewer__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 640px), (max-height: 500px) and (pointer: coarse) {
  .image-viewer {
    width: 100%;
    height: 100dvh;
    margin: 0;
    border: 0;
    border-radius: 0;
  }

  .image-viewer__toolbar {
    padding-top: max(8px, env(safe-area-inset-top));
    padding-right: max(8px, env(safe-area-inset-right));
    padding-bottom: 8px;
    padding-left: max(12px, env(safe-area-inset-left));
  }

  .image-viewer__actions button {
    width: 44px;
    height: 44px;
  }
}
</style>
