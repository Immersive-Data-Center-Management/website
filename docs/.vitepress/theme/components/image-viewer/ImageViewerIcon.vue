<script setup lang="ts">
import { computed } from 'vue'
import expandIcon from './icons/expand.svg?url'
import minusIcon from './icons/minus.svg?url'
import plusIcon from './icons/plus.svg?url'
import fitIcon from './icons/fit.svg?url'
import closeIcon from './icons/close.svg?url'

const props = defineProps<{
  name: 'expand' | 'minus' | 'plus' | 'fit' | 'close'
}>()
const icons = {
  expand: expandIcon,
  minus: minusIcon,
  plus: plusIcon,
  fit: fitIcon,
  close: closeIcon,
}
// SVG strokes use currentColor for standalone use. As alpha masks, their
// visible color comes from the CSS background-color below.
const iconStyle = computed(() => ({
  '--icon-url': 'url("' + icons[props.name] + '")',
}))
</script>

<template>
  <span class="image-viewer-icon" aria-hidden="true" :style="iconStyle"></span>
</template>

<style scoped>
.image-viewer-icon {
  display: inline-block;
  width: 16px;
  height: 16px;
  flex: none;
  background-color: currentColor;
  mask: var(--icon-url) center / contain no-repeat;
}
</style>
