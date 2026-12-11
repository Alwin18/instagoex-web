import { Suspense } from "react";
import { StoryViewerClient } from "@/components/stories/story-viewer-client";

export default function StoryViewerPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[100dvh] w-full max-w-[430px] mx-auto bg-video-scrim border-x border-border" />
      }
    >
      <StoryViewerClient />
    </Suspense>
  );
}
