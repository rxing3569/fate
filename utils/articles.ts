export interface Article {
  slug: string;
  title: string;
  fileName: string;
  preview: string;
  category: string;
  date: string;
  readingTime: string;
  html: string;
  searchText: string;
  sections: { id: string; title: string }[];
  coverImage?: string;
  coverAlt?: string;
  closingCta: {
    intro: string;
    question: string;
    reportLabel: string;
    reportCategory: "general" | "ten_year";
  };
  coverThumbnail?: string;
  nextStepVariant: "intro" | "stars" | "fortune" | "generic";
  seoDescription: string;
  seoKeywords: string[];
}

const files = import.meta.glob("../data/articles/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function toPlainText(html: string) {
  const entities: Record<string, string> = {
    amp: "&",
    quot: '"',
    apos: "'",
    lt: "<",
    gt: ">",
    nbsp: " ",
    "#39": "'",
  };
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&([\w#]+);/g, (entity, name) => entities[name] ?? entity)
    .replace(/\s+/g, " ")
    .trim();
}

function parseArticle(path: string, raw: string): Article {
  const slug = path.split("/").pop()!.replace(/\.html$/, "");
  const metadataComment = raw.match(/^<!--\s*([\s\S]*?)\s*-->\s*/);
  const metadata: Record<string, string> = metadataComment
    ? JSON.parse(metadataComment[1]!)
    : {};
  const sections: Article["sections"] = [];
  const body = raw.slice(metadataComment?.[0].length ?? 0);
  const html = body.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi, (heading, attributes, label) => {
    const existingId = attributes.match(/\sid=(?:"([^"]+)"|'([^']+)')/i);
    const id = existingId?.[1] ?? existingId?.[2] ?? `section-${sections.length + 1}`;
    sections.push({ id, title: toPlainText(label) });
    return existingId ? heading : `<h2 id="${id}"${attributes}>${label}</h2>`;
  });
  const nextStepVariant = ["intro", "stars", "fortune"].includes(
    metadata.nextStepVariant || "",
  )
    ? (metadata.nextStepVariant as Article["nextStepVariant"])
    : "generic";
  return {
    slug,
    title: metadata.title || slug,
    fileName: metadata.fileName || slug,
    preview: [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
      .map(([, paragraph]) => toPlainText(paragraph!))
      .find(Boolean) || "",
    category: metadata.category || "紫微入門",
    date: metadata.date || "",
    readingTime: metadata.readingTime || "5 分鐘",
    html,
    searchText: toPlainText(body),
    sections,
    coverImage: metadata.coverImage,
    coverAlt: metadata.coverAlt,
    closingCta: {
      intro: metadata.ctaIntro || `想進一步理解〈${metadata.title || slug}〉提到的觀念？可以先從自己的命盤找出對應的星曜與宮位。`,
      question: metadata.ctaQuestion || `請結合我的命盤，說明〈${metadata.title || slug}〉裡有哪些觀念適合用來理解我目前的生活。`,
      reportLabel: metadata.ctaReportLabel || "從我的命盤看這個主題",
      reportCategory: metadata.ctaReportCategory === "ten_year" ? "ten_year" : "general",
    },
    coverThumbnail: metadata.coverThumbnail,
    nextStepVariant,
    seoDescription: metadata.seoDescription || "",
    seoKeywords: (metadata.seoKeywords || "紫微斗數, 紫微解析, 命盤解析")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  };
}

export const articles = Object.entries(files)
  .map(([path, raw]) => parseArticle(path, raw))
  .sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.fileName.localeCompare(b.fileName),
  );

export const articleCategories = [...new Set(articles.map(({ category }) => category))]
  .sort((a, b) => a.localeCompare(b, "zh-Hant-TW"));

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}
