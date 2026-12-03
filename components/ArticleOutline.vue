<script setup lang="ts">
import { ChevronDown, ListTree } from "@lucide/vue";
import type { Article } from "~/utils/articles";

defineProps<{ sections: Article["sections"] }>();
const expanded = defineModel<boolean>({ required: true });
const id = useId();
</script>

<template>
  <nav class="article-outline glass" :aria-labelledby="`${id}-title`">
    <button
      :id="`${id}-title`"
      class="outline-toggle"
      type="button"
      :aria-expanded="expanded"
      :aria-controls="`${id}-sections`"
      @click="expanded = !expanded"
    >
      <ListTree :size="19" aria-hidden="true" />
      <span>內容大綱</span>
      <span class="outline-chevron" aria-hidden="true">
        <ChevronDown :size="19" />
      </span>
    </button>
    <ol v-show="expanded" :id="`${id}-sections`">
      <li v-for="section in sections" :key="section.id">
        <a :href="`#${encodeURIComponent(section.id)}`">{{ section.title }}</a>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.article-outline {
  border-radius: 20px;
  padding: 12px 16px;
}
.outline-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 0;
  border: 0;
  background: transparent;
  color: var(--mountain);
  font: inherit;
  font-size: 17px;
  font-weight: 800;
  text-align: start;
  cursor: pointer;
}
.outline-chevron {
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  margin-inline-start: auto;
  border-radius: 50%;
  background: var(--mountain);
  color: #fff;
}
.outline-toggle:hover .outline-chevron {
  background: #326f69;
}
.outline-toggle[aria-expanded="true"] .outline-chevron svg {
  transform: rotate(180deg);
}
.article-outline ol {
  display: grid;
  gap: 4px;
  margin: 8px 0 0;
  padding-inline-start: 24px;
  color: var(--text-soft);
  font-size: 14px;
  overflow-wrap: anywhere;
}
.article-outline a {
  display: inline-block;
  padding: 4px 0;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.article-outline a:hover {
  color: var(--cinnabar);
}
</style>
