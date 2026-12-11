"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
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
  type CommentItem,
  type ConversationItem,
  type FollowRequestItem,
  type NoteItem,
  type NotificationItem,
  type PostItem,
  type ReelItem,
  type StoryItem,
} from "@/lib/mock-serambi";
import { buildFilterCss } from "@/lib/serambi-helpers";

type UserProfile = typeof INITIAL_USER;

export type CreateContentMode = "Postingan" | "Cerita" | "Reels";

export type CreateDraft = {
  mode: CreateContentMode;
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

type CommentTargetKind = "post" | "reel";

type SerambiContextValue = {
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  stories: StoryItem[];
  markStorySeen: (username: string) => void;
  posts: PostItem[];
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addComment: (
    kind: CommentTargetKind,
    targetId: string,
    content: string,
    replyToId?: string
  ) => void;
  toggleLikeComment: (
    kind: CommentTargetKind,
    targetId: string,
    commentId: string
  ) => void;
  notifications: NotificationItem[];
  followRequests: FollowRequestItem[];
  handleFollowRequest: (id: string) => void;
  toggleFollowBack: (notifId: string) => void;
  unreadNotifications: number;
  clearUnreadNotifications: () => void;
  createDraft: CreateDraft;
  updateCreateDraft: (patch: Partial<CreateDraft>) => void;
  publishPost: (input: PublishPostInput) => CreateContentMode;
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

function appendCommentToList(
  comments: CommentItem[],
  user: UserProfile,
  content: string,
  replyToId?: string
): CommentItem[] {
  if (replyToId) {
    return comments.map((c) =>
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
                content,
                likes: 0,
              },
            ],
          }
        : c
    );
  }

  return [
    ...comments,
    {
      id: `c-${Date.now()}`,
      username: user.username,
      avatarUrl: user.avatarUrl,
      timeAgo: "Baru",
      content,
      likes: 0,
      replies: [],
    },
  ];
}

function toggleCommentLikeInList(
  comments: CommentItem[],
  commentId: string
): CommentItem[] {
  return comments.map((c) => {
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
  });
}

export function SerambiProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [stories, setStories] = useState<StoryItem[]>(INITIAL_STORIES);
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [followRequests, setFollowRequests] = useState<FollowRequestItem[]>(INITIAL_FOLLOW_REQUESTS);
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  const [createDraft, setCreateDraft] = useState<CreateDraft>({
    mode: "Postingan",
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

  const markStorySeen = useCallback((username: string) => {
    setStories((prev) =>
      prev.map((s) => (s.username === username && !s.seen ? { ...s, seen: true } : s))
    );
  }, []);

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

  function addComment(
    kind: CommentTargetKind,
    targetId: string,
    content: string,
    replyToId?: string
  ) {
    const trimmed = content.trim();
    if (!trimmed) return;

    if (kind === "reel") {
      setReels((prev) =>
        prev.map((r) =>
          r.id === targetId
            ? {
                ...r,
                commentsCount: r.commentsCount + 1,
                comments: appendCommentToList(r.comments, user, trimmed, replyToId),
              }
            : r
        )
      );
      return;
    }

    setPosts((prev) =>
      prev.map((p) =>
        p.id === targetId
          ? {
              ...p,
              commentCount: p.commentCount + 1,
              comments: appendCommentToList(p.comments, user, trimmed, replyToId),
            }
          : p
      )
    );
  }

  function toggleLikeComment(
    kind: CommentTargetKind,
    targetId: string,
    commentId: string
  ) {
    if (kind === "reel") {
      setReels((prev) =>
        prev.map((r) =>
          r.id === targetId
            ? { ...r, comments: toggleCommentLikeInList(r.comments, commentId) }
            : r
        )
      );
      return;
    }

    setPosts((prev) =>
      prev.map((p) =>
        p.id === targetId
          ? { ...p, comments: toggleCommentLikeInList(p.comments, commentId) }
          : p
      )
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

  const clearUnreadNotifications = useCallback(() => {
    setUnreadNotifications(0);
  }, []);

  function updateCreateDraft(patch: Partial<CreateDraft>) {
    setCreateDraft((prev) => ({ ...prev, ...patch }));
  }

  function publishPost(input: PublishPostInput): CreateContentMode {
    const mediaList =
      createDraft.media.length > 0
        ? createDraft.media
        : [{ url: MEDIA.keramik, alt: "Unggahan baru Serambi" }];
    const filterStyle = buildFilterCss(
      createDraft.filterId,
      createDraft.filterIntensity
    );

    if (createDraft.mode === "Cerita") {
      const primary = mediaList[0];
      setStories((prev) =>
        prev.map((s) =>
          s.isOwn
            ? {
                ...s,
                seen: false,
                timeAgo: "Baru",
                segments: [
                  ...s.segments,
                  { id: `seg-${Date.now()}`, imageUrl: primary.url, alt: primary.alt },
                ],
              }
            : s
        )
      );
      return "Cerita";
    }

    if (createDraft.mode === "Reels") {
      const primary = mediaList[0];
      const newReel: ReelItem = {
        id: `reel-${Date.now()}`,
        username: user.username,
        avatarUrl: user.avatarUrl,
        imageUrl: primary.url,
        alt: primary.alt,
        caption: input.caption.trim() || "Reel baru di Serambi.",
        audioTitle: "Suara asli · Studio Serambi",
        likesCount: 0,
        isLiked: false,
        isSaved: false,
        isFollowing: false,
        commentsCount: 0,
        repostsCount: 0,
        sharesDisplay: "0",
        friendsMode: true,
        comments: [],
      };
      setReels((prev) => [newReel, ...prev]);
      return "Reels";
    }

    const newPost: PostItem = {
      id: `post-${Date.now()}`,
      username: user.username,
      avatarUrl: user.avatarUrl,
      ring: input.audience === "close_friends" ? "clay" : "primary",
      location: input.location || "Yogyakarta, Indonesia",
      media: mediaList,
      filterStyle,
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
    return "Postingan";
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

  const markConversationRead = useCallback((threadId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === threadId && c.unread ? { ...c, unread: false } : c))
    );
  }, []);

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
