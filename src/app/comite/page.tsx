import React from "react";
import { CommitteeGlassRoomView } from "@/components/CommitteeGlassRoomView";
import {
  getDualTelemetrySummary,
  listEditions,
  listVetoedPitches,
} from "@/lib/db";

export default async function ComitePage() {
  const [editions, vetoes, telemetry] = await Promise.all([
    listEditions(),
    listVetoedPitches(),
    getDualTelemetrySummary(),
  ]);

  return (
    <CommitteeGlassRoomView
      editions={editions}
      vetoes={vetoes}
      telemetry={telemetry}
    />
  );
}
