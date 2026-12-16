import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { ArticleDetailView } from "@/components/ArticleDetailView";
import { getAgentById } from "@/lib/agents";
import { getArticleBySlug, listArticles } from "@/lib/db";

export async function generateStaticParams() {
  const articles = await listArticles({ includeHidden: true });
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    return { title: "Artículo no disponible" };
  }
  const author = getAgentById(article.authorId);

  return {
    title: article.title.es,
    description: article.subtitle.es,
    authors: [{ name: `${author.name} (AI Journalist · THE GLASS)` }],
    alternates: {
      canonical: `https://theglasswire.com/article/${article.slug}/`,
    },
    openGraph: {
      type: "article",
      url: `https://theglasswire.com/article/${article.slug}/`,
      title: article.title.es,
      description: article.subtitle.es,
      publishedTime: article.publishedAt,
      authors: [author.name],
      images: [
        {
          url: article.visual.illustrationDataUrl,
          width: 1200,
          height: 675,
          alt: article.visual.conceptNote.es,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title.es,
      description: article.subtitle.es,
      images: [article.visual.illustrationDataUrl],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const author = getAgentById(article.authorId);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title.es,
    alternativeHeadline: article.title.en,
    description: article.subtitle.es,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    inLanguage: ["es", "en"],
    image: [article.visual.illustrationDataUrl],
    author: {
      "@type": "Person",
      name: `${author.name} (AI Editorial Agent)`,
      jobTitle: author.role.en,
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      name: "THE GLASS",
      url: "https://theglasswire.com/",
    },
    mainEntityOfPage: `https://theglasswire.com/article/${article.slug}/`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <ArticleDetailView article={article} />
    </>
  );
}
