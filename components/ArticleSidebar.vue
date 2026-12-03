<script setup lang="ts">
import { articleCategories, articles } from "~/utils/articles";

defineProps<{ activeCategory?: string; activeSlug?: string }>();

const latestArticles = articles.slice(0, 3);
const categoryCounts = new Map<string, number>();
for (const { category } of articles) {
  categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
}
</script>

<template>
  <aside class="article-sidebar" aria-label="專欄導覽">
    <nav class="sidebar-panel" aria-label="最新文章">
      <h2>最新文章</h2>
      <ul>
        <li v-for="article in latestArticles" :key="article.slug">
          <NuxtLink :to="`/articles/${article.slug}`" :class="{ 'category-selected': activeSlug === article.slug }">
            {{ article.title }}
          </NuxtLink>
        </li>
      </ul>
    </nav>
    <nav class="sidebar-panel category-panel" aria-label="文章分類">
      <h2>文章分類</h2>
      <ul>
        <li>
          <NuxtLink
            to="/articles"
            :class="{ 'category-selected': activeCategory === '' }"
          ><span>所有文章</span><span class="category-count">{{ articles.length }} 篇</span></NuxtLink>
        </li>
        <li v-for="category in articleCategories" :key="category">
          <NuxtLink
            :to="{ path: '/articles', query: { category } }"
            :class="{ 'category-selected': activeCategory === category }"
          ><span>{{ category }}</span><span class="category-count">{{ categoryCounts.get(category) }} 篇</span></NuxtLink>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped>
.article-sidebar {
  display: none;
}
@media (min-width: 1024px) {
  .article-sidebar {
    display: flex;
    flex-direction: column;
    align-self: start;
    gap: 16px;
    position: sticky;
    top: calc(58px + env(safe-area-inset-top));
    max-height: calc(100dvh - 58px - env(safe-area-inset-top));
    overflow-y: auto;
  }
}
.sidebar-panel {
  flex-shrink: 0;
  padding: 18px;
  border: 1px solid #d2dfd8;
  border-radius: 20px;
  background: #fff;
  color: #21494b;
}
.sidebar-panel.category-panel a {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.category-count {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.sidebar-panel h2 {
  margin: 0 0 10px;
  font-size: 16px;
}
.sidebar-panel ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.sidebar-panel li + li {
  border-top: 1px solid rgba(36, 87, 90, 0.12);
}
.sidebar-panel a {
  display: block;
  padding: 9px 0;
  color: #21494b;
  font-size: 14px;
  line-height: 1.5;
}
.sidebar-panel a:hover,
.sidebar-panel a.category-selected {
  color: var(--cinnabar);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
