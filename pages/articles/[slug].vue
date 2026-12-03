<script setup lang="ts">
import { ChevronLeft, Clock } from "@lucide/vue";
import defaultCover from "~/assets/images/bg_landscape2.png";
import { getArticle } from "~/utils/articles";
import type { NextStepAction } from "~/types/next-step";
const route = useRoute();
const outlineExpanded = ref(true);
watch(() => route.params.slug, () => { outlineExpanded.value = true; });
const article = computed(() => getArticle(String(route.params.slug || "")));
if (!article.value)
  throw createError({ statusCode: 404, statusMessage: "找不到這篇文章" });
const articleSeoTitle = computed(
  () =>
    `${article.value?.title || "紫微斗數專欄"}｜江映澄紫微、AI紫微、紫微教學平台`,
);
const articleSeoDescription = computed(
  () => article.value?.seoDescription || "",
);
const articleCanonical = computed(
  () => `https://www.fatejyc.com/articles/${article.value?.slug || ""}/`,
);
const socialImage = computed(() =>
  new URL(article.value?.coverImage || "/og.png", articleCanonical.value).href,
);
const socialImageAlt = computed(() =>
  article.value?.coverAlt || "江映澄紫微｜AI 紫微斗數命盤解析",
);
useSeoMeta({
  title: () => articleSeoTitle.value,
  description: () => articleSeoDescription.value,
  keywords: () => article.value?.seoKeywords.join(", ") || "",
  ogTitle: () => articleSeoTitle.value,
  ogDescription: () => articleSeoDescription.value,
  ogType: "article",
  ogImage: () => socialImage.value,
  ogImageAlt: () => socialImageAlt.value,
  twitterImage: () => socialImage.value,
  twitterImageAlt: () => socialImageAlt.value,
  articlePublishedTime: () => article.value?.date,
  ogUrl: () => articleCanonical.value,
  twitterCard: "summary_large_image",
  twitterTitle: () => articleSeoTitle.value,
  twitterDescription: () => articleSeoDescription.value,
});
useHead(() => ({
  link: [{ rel: "canonical", href: articleCanonical.value }],
  script: article.value ? [{
    key: "article-structured-data",
    type: "application/ld+json",
    textContent: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          mainEntityOfPage: articleCanonical.value,
          headline: article.value.title,
          description: articleSeoDescription.value,
          datePublished: article.value.date,
          articleSection: article.value.category,
          inLanguage: "zh-Hant-TW",
          publisher: { "@type": "Organization", name: "江映澄紫微", url: "https://www.fatejyc.com/" },
          ...(article.value.coverImage ? { image: socialImage.value } : {}),
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "首頁", item: "https://www.fatejyc.com/" },
            { "@type": "ListItem", position: 2, name: "命理專欄", item: "https://www.fatejyc.com/articles/" },
            { "@type": "ListItem", position: 3, name: article.value.title, item: articleCanonical.value },
          ],
        },
      ],
    }).replaceAll("<", "\\u003c"),
  }] : [],
}));
const articleNextSteps = computed<NextStepAction[]>(() => {
  const current = article.value!;
  const { closingCta, nextStepVariant } = current;
  return [
    {
      id: closingCta.reportCategory === "ten_year"
        ? "article_fortune_to_ten_year"
        : nextStepVariant === "stars" ? "article_stars_to_report" : "article_intro_to_report",
      eyebrow: "",
      title: "",
      description: "",
      label: closingCta.reportLabel,
      destination: "report",
      reportCategory: closingCta.reportCategory,
    },
    {
      id: nextStepVariant === "stars" ? "article_stars_to_qa" : "article_to_qa",
      eyebrow: "",
      title: "",
      description: "",
      label: "帶著問題問 AI",
      destination: "qa",
      questions: [closingCta.question],
    },
  ];
});
</script>
<template>
  <AppPageLayout
    v-if="article"
    title="命理專欄"
    screen-class="article-screen"
    show-back
  >
    <template #title><span class="article-app-title">命理專欄</span></template>
    <main class="article-content">
      <ArticleBreadcrumb :current="article.title" />
      <div class="articles-columns">
        <div class="article-main">
          <article>
            <header class="article-heading">
              <h1>{{ article.title }}</h1>
              <div class="article-meta">
                <time :datetime="article.date">{{ article.date }}</time>
                <span><Clock :size="13" aria-hidden="true" />{{ article.readingTime }}</span>
                <NuxtLink class="article-category" :to="{ path: '/articles', query: { category: article.category } }">
                  {{ article.category }}
                </NuxtLink>
              </div>
            </header>
            <img
              class="article-cover"
              :src="article.coverImage || defaultCover"
              :alt="article.coverAlt || ''"
              width="1200"
              height="630"
              fetchpriority="high"
            />
            <ArticleOutline
              v-if="article.sections.length"
              v-model="outlineExpanded"
              class="article-outline-placement"
              :sections="article.sections"
            />
            <div class="article-surface glass">
              <div class="article-body" v-html="article.html" />
              <NextStepCtas
                :inline-intro="article.closingCta.intro"
                :source="{ type: 'article', id: article.slug }"
                :actions="articleNextSteps"
              />
            </div>
          </article>
          <NuxtLink class="back-link" to="/articles"
            ><ChevronLeft :size="15" />返回所有文章</NuxtLink
          >
        </div>
        <ArticleSidebar :active-category="article.category" :active-slug="article.slug" />
      </div>
    </main>
  </AppPageLayout>
</template>
<style scoped>
.article-content {
  padding: 22px 18px 120px;
}
.article-app-title {
  overflow: hidden;
  color: var(--mountain);
  font-size: 18px;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.article-heading {
  padding: 22px 6px 25px;
}
.article-category {
  margin-inline-start: auto;
  padding: 3px 9px;
  border: 1px solid #c9ded7;
  border-radius: 999px;
  background: #edf5f1;
  white-space: nowrap;
  color: var(--mountain);
  font-size: 13px;
  font-weight: 900;
}
.article-category:hover,
.article-category:focus-visible {
  background: #deeee7;
  text-decoration: underline;
}
.article-heading h1 {
  margin: 9px 0;
  font-family: var(--font-family-base);
  font-size: 28px;
  line-height: 1.42;
}
.article-meta {
  display: flex;
  align-items: center;
  gap: clamp(8px, 3vw, 17px);
  white-space: nowrap;
  color: rgba(36, 87, 90, 0.48);
  font-size: 12px;
}
.article-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}
.article-cover {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1200 / 630;
  object-fit: cover;
  object-position: center 56%;
  border-radius: 24px;
}
.article-outline-placement {
  margin: 20px 0;
}
.article-surface {
  padding: 24px 20px;
  border-radius: 28px;
  color: var(--color-text-primary);
  font-size: 16px;
  line-height: 1.9;
  overflow-wrap: anywhere;
}
.article-body :deep(h2) {
  margin: var(--article-h2-spacing, 48px) 0 12px;
  color: var(--mountain);
  font-size: 22px;
  line-height: 1.45;
  scroll-margin-top: calc(74px + env(safe-area-inset-top));
}
.article-body :deep(.article-anchor) {
  scroll-margin-top: calc(74px + env(safe-area-inset-top));
}
.article-body :deep(h3) {
  margin: 22px 0 8px;
  color: var(--mountain);
  font-size: 18px;
  line-height: 1.5;
}
.article-body :deep(p),
.article-body :deep(ul),
.article-body :deep(ol) {
  margin: 0 0 14px;
}
.article-body :deep(a) {
  color: var(--jade);
  text-decoration: underline;
}
.article-body :deep(img) {
  max-width: 100%;
  height: auto;
}
.article-body > :deep(:last-child) {
  margin-bottom: 0;
}
.article-body > :deep(:first-child) {
  margin-top: 0;
}
@media (prefers-reduced-motion: no-preference) {
  :global(html:has(.article-screen)) {
    scroll-behavior: smooth;
  }
}
.back-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: fit-content;
  margin: 24px auto 0;
  color: var(--mountain);
  font-size: 13px;
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 3px;
}
@media (min-width: 760px) {
  .article-content {
    padding-inline: 28px;
  }
  .article-surface {
    --article-h2-spacing: 64px;
    padding: 38px 42px;
  }
  .article-heading h1 {
    font-size: 34px;
  }
}
</style>
