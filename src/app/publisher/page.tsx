import React from "react";
import { PublisherConsoleView } from "@/components/PublisherConsoleView";

export default function PublisherPage() {
  return (
    <PublisherConsoleView
      initialDirective=""
      hasEnvGeminiKey={true}
      initialArticles={[]}
      initialElenaMessages={[]}
      initialGroupMessages={[]}
    />
  );
}
