import React, { Suspense } from "react";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";

export const metadata = {
  title: "Document Editor — Cover Hub",
};

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading Cover Hub Editor...
        </div>
      }
    >
      <EditorWorkspace />
    </Suspense>
  );
}
