"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArticleDetailView } from "@/components/ArticleDetailView";
import { glassApiUrl } from "@/lib/api-client";
import { Article } from "@/lib/types";

export default function DynamicArticleReaderPage() {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const parts = window.location.pathname
      .replace(/\/+$/, "")
      .split("/")
      .filter(Boolean);
    const urlSlug =
      new URLSearchParams(window.location.search).get("slug") ||
      (parts[0] === "article" ? parts[1] : parts[parts.length - 1]) ||
      "";

    if (!urlSlug || urlSlug === "article-reader") {
      setLoading(false);
      return;
    }

    fetch(glassApiUrl(`/bootstrap?view=article&slug=${encodeURIComponent(urlSlug)}`))
      .then((r) => r.json())
      .then((data) => {
        if (data?.article) {
          setArticle(data.article);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-20 text-center font-mono text-xs uppercase tracking-widest">
        Cargando crónica verificada desde THE GLASS Wire...
      </main>
    );
  }

  if (!article) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-8 py-20 text-center space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#E3120B]">
          404 // DESPACHO NO DISPONIBLE
        </p>
        <h1 className="font-display font-bold text-3xl">
          Este artículo no existe o se encuentra en revisión preventiva
        </h1>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 border border-[#111111] font-sans text-xs font-bold uppercase tracking-wider"
        >
          Volver a Portada
        </Link>
      </main>
    );
  }

  return <ArticleDetailView article={article} />;
}
