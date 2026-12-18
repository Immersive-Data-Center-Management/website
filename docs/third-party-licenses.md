---
title: Third-party notices
sidebar: false
outline: 2
---

<script setup>
import { data } from './third-party-licenses.data.mts'
import noticesUrl from '../THIRDPARTY.txt?url'
</script>

# Third-party notices

<a :href="noticesUrl" download="THIRDPARTY.txt">Download the notices as a text file</a>

## Components

<table>
  <thead>
    <tr><th>Component</th><th>Version</th><th>License</th><th>Project</th></tr>
  </thead>
  <tbody>
    <tr v-for="component in data.components" :key="component.name + '@' + component.version">
      <td>{{ component.name }}</td>
      <td>{{ component.version }}</td>
      <td><a :href="'#notice-' + component.noticeId">{{ component.license }}</a></td>
      <td>
        <a v-if="component.homepage" :href="component.homepage" target="_blank" rel="noopener noreferrer">Source</a>
        <span v-else>—</span>
      </td>
    </tr>
  </tbody>
</table>

## License notices

<section v-for="notice in data.notices" :key="notice.id" :aria-labelledby="'notice-' + notice.id">
  <h3 :id="'notice-' + notice.id">Notice {{ notice.id }}</h3>
  <p>License: {{ notice.license }}</p>
  <ul>
    <li v-for="component in data.components.filter(item => item.noticeId === notice.id)" :key="component.name + '@' + component.version">
      {{ component.name }} — {{ component.version }}
    </li>
  </ul>
  <details class="license-notice">
    <summary>License text and copyright</summary>
    <pre>{{ notice.text }}</pre>
    <template v-for="(text, index) in notice.upstreamNotices" :key="index">
      <h4>Upstream NOTICE</h4>
      <pre>{{ text }}</pre>
    </template>
  </details>
</section>

<style scoped>
.license-notice {
  margin: 16px 0 24px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.license-notice summary {
  cursor: pointer;
  font-weight: 600;
}

.license-notice pre {
  margin: 16px 0 0;
  padding: 16px;
  border-radius: 6px;
  background: var(--vp-code-block-bg);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-family: var(--vp-font-family-mono);
  font-size: 0.875rem;
  line-height: 1.6;
}
</style>
