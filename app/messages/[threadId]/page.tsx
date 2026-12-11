import { Suspense } from "react";
import { ChatThreadClient } from "@/components/messages/chat-thread-client";

export default function ChatThreadPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[100dvh] w-full max-w-[430px] mx-auto bg-card border-x border-border" />
      }
    >
      <ChatThreadClient />
    </Suspense>
  );
}
