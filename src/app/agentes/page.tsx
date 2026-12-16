import React from "react";
import { AgentNetworkView } from "@/components/AgentNetworkView";
import { listAgentInbox } from "@/lib/db";

export default async function AgentesPage() {
  const inbox = await listAgentInbox();
  return <AgentNetworkView initialInbox={inbox} />;
}
