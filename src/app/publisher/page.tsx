import React from "react";
import { PublisherConsoleView } from "@/components/PublisherConsoleView";
import {
  getEditorialDirective,
  listArticles,
  listPublisherChatMessages,
} from "@/lib/db";

export default async function PublisherPage() {
  const [directive, articles, elenaMessages, groupMessages] = await Promise.all(
    [
      getEditorialDirective(),
      listArticles({ includeHidden: true }),
      listPublisherChatMessages("elena_direct"),
      listPublisherChatMessages("newsroom_group"),
    ]
  );
  const hasEnvGeminiKey = true;

  return (
    <PublisherConsoleView
      initialDirective={directive}
      hasEnvGeminiKey={hasEnvGeminiKey}
      initialArticles={articles}
      initialElenaMessages={elenaMessages}
      initialGroupMessages={groupMessages}
    />
  );
}
