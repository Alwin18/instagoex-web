"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  INITIAL_CONVERSATIONS,
  INITIAL_FOLLOW_REQUESTS,
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_REELS,
  INITIAL_STORIES,
  INITIAL_USER,
  MEDIA,
  type ConversationItem,
  type FollowRequestItem,
  type NoteItem,
  type NotificationItem,
  type PostItem,
  type ReelItem,
  type StoryItem,
} from "@/lib/mock-serambi";

type UserProfile = typeof INITIAL_USER;

export type CreateDraft = {
  media: { url: string; alt: string }[];
  aspect: "1:1" | "4:5";
  filterId: string;
  filterIntensity: number;
};

type PublishPostInput = {
  caption: string;
  location: string;
  audience: "all" | "close_friends";
};

type SerambiContextValue = {
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  stories: StoryItem[];
  markStorySeen: (username: string) => void;
  posts: PostItem[];
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addComment: (postId: string, content: string, replyToId?: string) => void;
  toggleLikeComment: (postId: string, commentId: string) => void;
  notifications: NotificationItem[];
  followRequests: FollowRequestItem[];
  handleFollowRequest: (id: string) => void;
  toggleFollowBack: (notifId: string) => void;
  unreadNotifications: number;
  clearUnreadNotifications: () => void;
  createDraft: CreateDraft;
  updateCreateDraft: (patch: Partial<CreateDraft>) => void;
  publishPost: (input: PublishPostInput) => void;
  reels: ReelItem[];
  toggleLikeReel: (reelId: string) => void;
  toggleSaveReel: (reelId: string) => void;
  toggleFollowReel: (reelId: string) => void;
  notes: NoteItem[];
  updateOwnNote: (text: string) => void;
  conversations: ConversationItem[];
  sendMessage: (threadId: string, text: string) => void;
  markConversationRead: (threadId: string) => void;
};

const SerambiContext = createContext<SerambiContextValue | null>(null);

export function SerambiProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [stories, setStories] = useState<StoryItem[]>(INITIAL_STORIES);
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [followRequests, setFollowRequests] = useState<FollowRequestItem[]>(INITIAL_FOLLOW_REQUESTS);
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  const [createDraft, setCreateDraft] = useState<CreateDraft>({
    media: [
      { url: MEDIA.keramik, alt: "Keramik stoneware" },
      { url: MEDIA.kopiJogja1, alt: "Kopi pagi Jogja" },
    ],
    aspect: "1:1",
    filterId: "serambi",
    filterIntensity: 68,
  });
  const [reels, setReels] = useState<ReelItem[]>(INITIAL_REELS);
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [conversations, setConversations] = useState<ConversationItem[]>(INITIAL_CONVERSATIONS);

  function updateUser(patch: Partial<UserProfile>) {
    setUser((prev) => ({ ...prev, ...patch }));
  }

  function markStorySeen(username: string) {
    setStories((prev) =>
      prev.map((s) => (s.username === username ? { ...s, seen: true } : s))
    );
  }

  function toggleLikePost(postId: string) {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.isLiked;
        return { ...p, isLiked: nextLiked, likes: p.likes + (nextLiked ? 1 : -1) };
      })
    );
  }

  function toggleSavePost(postId: string) {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, isSaved: !p.isSaved } : p))
    );
  }

  function addComment(postId: string, content: string, replyToId?: string) {
    const trimmed = content.trim();
    if (!trimmed) return;

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;

        if (replyToId) {
          return {
            ...p,
            commentCount: p.commentCount + 1,
            comments: p.comments.map((c) =>
              c.id === replyToId
                ? {
                    ...c,
                    replies: [
                      ...c.replies,
                      {
                        id: `r-${Date.now()}`,
                        username: user.username,
                        avatarUrl: user.avatarUrl,
                        timeAgo: "Baru",
                        content: trimmed,
                        likes: 0,
                      },
                    ],
                  }
                : c
            ),
          };
        }

        return {
          ...p,
          commentCount: p.commentCount + 1,
          comments: [
            ...p.comments,
            {
              id: `c-${Date.now()}`,
              username: user.username,
              avatarUrl: user.avatarUrl,
              timeAgo: "Baru",
              content: trimmed,
              likes: 0,
              replies: [],
            },
          ],
        };
      })
    );
  }

  function toggleLikeComment(postId: string, commentId: string) {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) => {
            if (c.id === commentId) {
              const liked = !c.isLiked;
              return { ...c, isLiked: liked, likes: c.likes + (liked ? 1 : -1) };
            }
            return {
              ...c,
              replies: c.replies.map((r) => {
                if (r.id !== commentId) return r;
                const liked = !r.isLiked;
                return { ...r, isLiked: liked, likes: r.likes + (liked ? 1 : -1) };
              }),
            };
          }),
        };
      })
    );
  }

  function handleFollowRequest(id: string) {
    setFollowRequests((prev) => prev.filter((r) => r.id !== id));
  }

  function toggleFollowBack(notifId: string) {
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.id !== notifId || !n.followStatus) return n;
        return {
          ...n,
          followStatus: n.followStatus === "follow-back" ? "following" : "follow-back",
        };
      })
    );
  }

  function clearUnreadNotifications() {
    setUnreadNotifications(0);
  }

  function updateCreateDraft(patch: Partial<CreateDraft>) {
    setCreateDraft((prev) => ({ ...prev, ...patch }));
  }

  function publishPost(input: PublishPostInput) {
    const newPost: PostItem = {
      id: `post-${Date.now()}`,
      username: user.username,
      avatarUrl: user.avatarUrl,
      ring: input.audience === "close_friends" ? "clay" : "primary",
      location: input.location || "Yogyakarta, Indonesia",
      media:
        createDraft.media.length > 0
          ? createDraft.media
          : [{ url: MEDIA.keramik, alt: "Unggahan baru Serambi" }],
      likes: 0,
      isLiked: false,
      isSaved: false,
      caption: input.caption.trim() || "Cerita baru di Serambi.",
      commentCount: 0,
      timeAgo: "BARU SAJA",
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    setUser((prev) => ({ ...prev, postsCount: prev.postsCount + 1 }));
  }

  function toggleLikeReel(reelId: string) {
    setReels((prev) =>
      prev.map((r) => {
        if (r.id !== reelId) return r;
        const nextLiked = !r.isLiked;
        return { ...r, isLiked: nextLiked, likesCount: r.likesCount + (nextLiked ? 1 : -1) };
      })
    );
  }

  function toggleSaveReel(reelId: string) {
    setReels((prev) =>
      prev.map((r) => (r.id === reelId ? { ...r, isSaved: !r.isSaved } : r))
    );
  }

  function toggleFollowReel(reelId: string) {
    setReels((prev) =>
      prev.map((r) => (r.id === reelId ? { ...r, isFollowing: !r.isFollowing } : r))
    );
  }

  function updateOwnNote(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setNotes((prev) =>
      prev.map((n) => (n.isOwn ? { ...n, text: trimmed.slice(0, 60) } : n))
    );
  }

  function sendMessage(threadId: string, text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const nowLabel = "Baru saja";
    setConversations((prev) =>
      prev.map((c) =>
        c.id === threadId
          ? {
              ...c,
              unread: false,
              preview: trimmed,
              timeLabel: nowLabel,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: "me",
                  type: "text",
                  text: trimmed,
                  time: nowLabel,
                  seen: false,
                },
              ],
            }
          : c
      )
    );
  }

  function markConversationRead(threadId: string) {
    setConversations((prev) =>
      prev.map((c) => (c.id === threadId ? { ...c, unread: false } : c))
    );
  }

  return (
    <SerambiContext.Provider
      value={{
        user,
        updateUser,
        stories,
        markStorySeen,
        posts,
        toggleLikePost,
        toggleSavePost,
        addComment,
        toggleLikeComment,
        notifications,
        followRequests,
        handleFollowRequest,
        toggleFollowBack,
        unreadNotifications,
        clearUnreadNotifications,
        createDraft,
        updateCreateDraft,
        publishPost,
        reels,
        toggleLikeReel,
        toggleSaveReel,
        toggleFollowReel,
        notes,
        updateOwnNote,
        conversations,
        sendMessage,
        markConversationRead,
      }}
    >
      {children}
    </SerambiContext.Provider>
  );
}

export function useSerambi() {
  const ctx = useContext(SerambiContext);
  if (!ctx) {
    throw new Error("useSerambi harus digunakan di dalam SerambiProvider");
  }
  return ctx;
}
