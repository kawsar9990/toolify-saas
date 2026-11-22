import { Suspense } from "react";
import type { Metadata } from "next";
import { ALL_TOOLS } from "@/data/Tools/all-tools";
import AllToolsClient from "./AllToolsClient";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export const metadata: Metadata = {
  title: "All Tools | Toolify",
  description: "Explore and search all online tools available on Toolify.",
};

export default function AllToolsPage() {
  return (
    <Suspense fallback={<ToolLoader />}>
      <AllToolsClient tools={ALL_TOOLS} />
    </Suspense>
  );
}