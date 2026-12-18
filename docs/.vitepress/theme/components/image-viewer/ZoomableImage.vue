<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import ImageViewerIcon from './ImageViewerIcon.vue'

const props = defineProps<{
  src: string
  alt: string
  title: string
  caption?: string
  zoomSrc?: string
}>()

const ImageViewer = defineAsyncComponent(() => import('./ImageViewer.vue'))
const open = ref(false)
const trigger = ref<HTMLButtonElement>()
const route = useRoute()
const source = computed(() => withBase(props.src))

watch(
  () => route.path,
  () => {
    open.value = false
  },
)
</script>

<template>
  <figure class="zoomable-image">
    <button
      ref="trigger"
      type="button"
      class="zoomable-image__trigger"
      aria-haspopup="dialog"
      :aria-label="`Enlarge: ${alt}`"
      @click="open = true"
    >
      <img :src="source" :alt="alt" loading="lazy" decoding="async" />
      <span class="zoomable-image__expand">
        <ImageViewerIcon name="expand" />
      </span>
    </button>
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
  <ImageViewer
    v-if="open"
    :src="withBase(zoomSrc || src)"
    :alt="alt"
    :title="title"
    :opener="trigger"
    @close="open = false"
  />
</template>

<style scoped>
.zoomable-image {
  margin: 24px 0;
}

.zoomable-image__trigger {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 24px;
  overflow: hidden;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: zoom-in;
}

.zoomable-image__trigger img {
  display: block;
  width: 100%;
  height: auto;
  margin: 0;
}

.zoomable-image__expand {
  position: absolute;
  top: 11px;
  right: 11px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
}

.zoomable-image__trigger:hover .zoomable-image__expand {
  background: var(--vp-c-bg-mute);
  color: var(--vp-c-text-1);
}

.zoomable-image__trigger:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.zoomable-image figcaption {
  margin-top: 8px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 20px;
}

@media (max-width: 640px) {
  .zoomable-image__trigger {
    padding: 16px;
  }
}
</style>
