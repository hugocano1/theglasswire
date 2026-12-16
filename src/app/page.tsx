import React, { Suspense } from "react";
import { HomeFeedView } from "@/components/HomeFeedView";
import {
  getLatestEdition,
  listArticles,
  listVetoedPitches,
} from "@/lib/db";

export default async function HomePage() {
  const [edition, articles, vetoes] = await Promise.all([
    getLatestEdition(),
    listArticles(),
    listVetoedPitches(),
  ]);

  return (
    <Suspense fallback={<div className="max-w-[1380px] mx-auto p-8 font-mono text-xs">Loading THE GLASS...</div>}>
      <HomeFeedView
        edition={edition}
        articles={articles}
        vetoes={vetoes}
      />
    </Suspense>
  );
}
