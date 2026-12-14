"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  apiFetch,
  apiFetchEnvelope,
  clearStoredTokens,
  getStoredTokens,
  uploadUrlOrFile,
} from "@/lib/api-client";
import {
  FALLBACK_AVATAR,
  mapCommentDTO,
  mapConversationDTO,
  mapFollowRequestDTO,
  mapMessageDTO,
  mapNoteDTO,
  mapNotificationDTO,
  mapPostDTO,
  mapReelDTO,
  mapStoryFeedUserDTO,
  mapStorySegmentDTO,
  type CommentDTO,
  type ConversationDTO,
  type FollowRequestDTO,
  type HighlightSummaryDTO,
  type MessageDTO,
  type NoteDTO,
  type NotificationDTO,
  type OwnProfileDTO,
  type PostDTO,
  type ProfilePostTileDTO,
  type ReelDTO,
  type StoryFeedUserDTO,
  type StorySegmentDTO,
} from "@/lib/api-types";
import {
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
import { formatCompactCountId } from "@/lib/serambi-helpers";
import { serambiWS } from "@/lib/ws-client";

export type UserProfile = {
  id: string;
  username: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  bio: string;
  website: string;
  postsCount: number;
  followersCount: number;
  followersDisplay: string;
  followingCount: number;
  isPrivate: boolean;
};

const EMPTY_USER: UserProfile = {
  id: "",
  username: "",
  fullName: "",
  email: "",
  avatarUrl: FALLBACK_AVATAR,
  bio: "",
  website: "",
  postsCount: 0,
  followersCount: 0,
  followersDisplay: "0",
  followingCount: 0,
  isPrivate: false,
};

export type CreateContentMode = "Postingan" | "Cerita" | "Reels";

export type CreateDraft = {
  mode: CreateContentMode;
  media: { url: string; alt: string }[];
  files?: Record<string, File>;
  aspect: "1:1" | "4:5";
  filterId: string;
  filterIntensity: number;
};

type PublishPostInput = {
  caption: string;
  location: string;
  audience: "all" | "close_friends";
  musicTitle?: string;
  hideLikeCount?: boolean;
  status?: "published" | "draft";
};

type UpdateUserInput = Partial<UserProfile> & {
  avatarFile?: File;
  clearAvatar?: boolean;
};

type CommentTargetKind = "post" | "reel";

type SerambiContextValue = {
  authReady: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  user: UserProfile;
  updateUser: (patch: UpdateUserInput) => Promise<void>;
  updatePrivacy: (isPrivate: boolean) => Promise<void>;
  stories: StoryItem[];
  loadStorySegments: (username: string) => Promise<StoryItem | null>;
  markStorySeen: (username: string, segmentId?: string) => Promise<void>;
  likeStorySegment: (segmentId: string, like: boolean) => Promise<void>;
  voteStoryPoll: (segmentId: string, optionId: string) => Promise<void>;
  replyStory: (segmentId: string, content: string) => Promise<void>;
  posts: PostItem[];
  myPostTiles: Record<"grid" | "reels" | "repost" | "tagged", ProfilePostTileDTO[]>;
  loadMyProfileTab: (tab: "grid" | "reels" | "repost" | "tagged") => Promise<void>;
  highlights: HighlightSummaryDTO[];
  toggleLikePost: (postId: string) => Promise<void>;
  toggleSavePost: (postId: string) => Promise<void>;
  loadComments: (
    kind: CommentTargetKind,
    targetId: string,
    sort?: "top" | "newest"
  ) => Promise<void>;
  addComment: (
    kind: CommentTargetKind,
    targetId: string,
    content: string,
    replyToId?: string
  ) => Promise<void>;
  toggleLikeComment: (
    kind: CommentTargetKind,
    targetId: string,
    commentId: string
  ) => Promise<void>;
  notifications: NotificationItem[];
  followRequests: FollowRequestItem[];
  handleFollowRequest: (id: string, accept?: boolean) => Promise<void>;
  toggleFollowBack: (notifId: string) => Promise<void>;
  unreadNotifications: number;
  clearUnreadNotifications: () => Promise<void>;
  createDraft: CreateDraft;
  updateCreateDraft: (patch: Partial<CreateDraft>) => void;
  publishPost: (input: PublishPostInput) => Promise<CreateContentMode>;
  reels: ReelItem[];
  loadReels: (mode: "all" | "friends") => Promise<void>;
  toggleLikeReel: (reelId: string) => Promise<void>;
  toggleSaveReel: (reelId: string) => Promise<void>;
  toggleFollowReel: (reelId: string) => Promise<void>;
  notes: NoteItem[];
  updateOwnNote: (text: string) => Promise<void>;
  conversations: (ConversationItem & { peerId?: string })[];
  loadConversationMessages: (threadId: string) => Promise<void>;
  openDirectConversation: (recipientId: string) => Promise<string>;
  sendMessage: (
    threadId: string,
    text: string,
    opts?: { msgType?: "text" | "photo" | "voice"; file?: File }
  ) => Promise<void>;
  markConversationRead: (threadId: string) => Promise<void>;
  toggleMessageReaction: (
    threadId: string,
    messageId: string,
    emoji: string
  ) => Promise<void>;
  batchShare: (
    targetType: "post" | "reel",
    targetId: string,
    recipientIds: string[],
    note?: string
  ) => Promise<void>;
  recordShare: (targetType: "post" | "reel", targetId: string) => Promise<void>;
};

const SerambiContext = createContext<SerambiContextValue | null>(null);

function mapOwnProfile(p: OwnProfileDTO): UserProfile {
  return {
    id: p.id,
    username: p.username,
    fullName: p.full_name,
    email: p.email,
    avatarUrl: p.avatar_url || FALLBACK_AVATAR,
    bio: p.bio,
    website: p.website,
    postsCount: p.posts_count,
    followersCount: p.followers_count,
    followersDisplay: formatCompactCountId(p.followers_count),
    followingCount: p.following_count,
    isPrivate: p.is_private,
  };
}

function toggleCommentLikeInList(
  comments: CommentItem[],
  commentId: string
): { next: CommentItem[]; targetLiked: boolean } {
  let targetLiked = true;
  const next = comments.map((c) => {
    if (c.id === commentId) {
      const liked = !c.isLiked;
      targetLiked = liked;
      return { ...c, isLiked: liked, likes: Math.max(0, c.likes + (liked ? 1 : -1)) };
    }
    return {
      ...c,
      replies: c.replies.map((r) => {
        if (r.id !== commentId) return r;
        const liked = !r.isLiked;
        targetLiked = liked;
        return { ...r, isLiked: liked, likes: Math.max(0, r.likes + (liked ? 1 : -1)) };
      }),
    };
  });
  return { next, targetLiked };
}

function appendCommentLocally(
  comments: CommentItem[],
  added: CommentItem,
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
                id: added.id,
                username: added.username,
                avatarUrl: added.avatarUrl,
                isCreator: added.isCreator,
                timeAgo: added.timeAgo,
                content: added.content,
                likes: added.likes,
                isLiked: added.isLiked,
              },
            ],
          }
        : c
    );
  }
  return [...comments, added];
}

function extractHashtags(caption: string): string[] {
  const matches = caption.match(/#([a-zA-Z0-9_]+)/g) ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of matches) {
    const clean = raw.slice(1).toLowerCase();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

function AuthRedirectGuard({
  authReady,
  isAuthenticated,
}: {
  authReady: boolean;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!authReady) return;
    const isAuthRoute = pathname === "/login" || pathname === "/register";
    if (!isAuthenticated && !isAuthRoute) {
      router.replace("/login");
    }
  }, [authReady, isAuthenticated, pathname, router]);

  return null;
}

export function SerambiProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile>(EMPTY_USER);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [myPostTiles, setMyPostTiles] = useState<
    Record<"grid" | "reels" | "repost" | "tagged", ProfilePostTileDTO[]>
  >({
    grid: [],
    reels: [],
    repost: [],
    tagged: [],
  });
  const [highlights, setHighlights] = useState<HighlightSummaryDTO[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [followRequests, setFollowRequests] = useState<FollowRequestItem[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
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
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [conversations, setConversations] = useState<
    (ConversationItem & { peerId?: string })[]
  >([]);

  const bootstrapSession = useCallback(async () => {
    await Promise.resolve();
    const { accessToken, refreshToken } = getStoredTokens();
    if (!accessToken && !refreshToken) {
      setIsAuthenticated(false);
      setUser(EMPTY_USER);
      serambiWS.disconnect();
      setAuthReady(true);
      return;
    }

    try {
      const me = await apiFetch<OwnProfileDTO>("/users/me");
      const mappedMe = mapOwnProfile(me);
      setUser(mappedMe);
      setIsAuthenticated(true);

      const latestToken = getStoredTokens().accessToken;
      if (latestToken) {
        serambiWS.connect(latestToken);
      }

      const [
        feedRes,
        storyRes,
        reelRes,
        notifEnv,
        freqRes,
        notesRes,
        convPrimary,
        convGeneral,
        convRequests,
        gridRes,
        hlRes,
      ] = await Promise.all([
        apiFetch<PostDTO[]>("/feed/posts?limit=20").catch(() => [] as PostDTO[]),
        apiFetch<StoryFeedUserDTO[]>("/stories/feed").catch(() => [] as StoryFeedUserDTO[]),
        apiFetch<ReelDTO[]>("/reels/feed?mode=all&limit=15").catch(() => [] as ReelDTO[]),
        apiFetchEnvelope<NotificationDTO[]>("/notifications?limit=30").catch(() => null),
        apiFetch<FollowRequestDTO[]>("/follow-requests?limit=20").catch(
          () => [] as FollowRequestDTO[]
        ),
        apiFetch<NoteDTO[]>("/notes").catch(() => [] as NoteDTO[]),
        apiFetch<ConversationDTO[]>("/conversations?tab=primary&limit=20").catch(
          () => [] as ConversationDTO[]
        ),
        apiFetch<ConversationDTO[]>("/conversations?tab=general&limit=20").catch(
          () => [] as ConversationDTO[]
        ),
        apiFetch<ConversationDTO[]>("/conversations?tab=requests&limit=20").catch(
          () => [] as ConversationDTO[]
        ),
        apiFetch<ProfilePostTileDTO[]>("/users/me/posts?tab=grid&limit=24").catch(
          () => [] as ProfilePostTileDTO[]
        ),
        apiFetch<HighlightSummaryDTO[]>("/users/me/highlights").catch(
          () => [] as HighlightSummaryDTO[]
        ),
      ]);

      setPosts(feedRes.map(mapPostDTO));
      setStories(storyRes.map((s) => mapStoryFeedUserDTO(s, mappedMe.username)));
      setReels(reelRes.map(mapReelDTO));
      if (notifEnv) {
        setNotifications((notifEnv.data ?? []).map(mapNotificationDTO));
        setUnreadNotifications(notifEnv.meta?.unread_count ?? 0);
      }
      setFollowRequests(freqRes.map(mapFollowRequestDTO));

      const mappedNotes = notesRes.map((n) => mapNoteDTO(n, mappedMe.id));
      if (!mappedNotes.some((n) => n.isOwn)) {
        mappedNotes.unshift({
          id: mappedMe.id,
          username: mappedMe.username,
          label: "Catatan Anda",
          avatarUrl: mappedMe.avatarUrl,
          text: "Tulis catatan...",
          isOwn: true,
        });
      }
      setNotes(mappedNotes);

      const allConvs = [...convPrimary, ...convGeneral, ...convRequests];
      const uniqueConvs = new Map<string, ConversationItem & { peerId?: string }>();
      for (const c of allConvs) {
        uniqueConvs.set(c.id, mapConversationDTO(c));
      }
      setConversations(Array.from(uniqueConvs.values()));
      setMyPostTiles((prev) => ({ ...prev, grid: gridRes }));
      setHighlights(hlRes);
    } catch {
      clearStoredTokens();
      serambiWS.disconnect();
      setIsAuthenticated(false);
      setUser(EMPTY_USER);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void bootstrapSession();
    }, 0);
    return () => clearTimeout(id);
  }, [bootstrapSession]);

  // Subscribe to realtime WebSocket events for DM messages & reactions.
  useEffect(() => {
    if (!isAuthenticated || !user.id) return;
    return serambiWS.subscribe((ev) => {
      if (ev.event === "message.new" && ev.payload?.conversation_id && ev.payload?.message) {
        const convId = String(ev.payload.conversation_id);
        const dto = ev.payload.message as MessageDTO;
        const mapped = mapMessageDTO(dto, user.id);

        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== convId) return c;
            if (c.messages.some((m) => m.id === mapped.id)) return c;
            return {
              ...c,
              unread: dto.sender_id !== user.id,
              preview: dto.body || "Lampiran media",
              timeLabel: "Baru",
              messages: [...c.messages, mapped],
            };
          })
        );
      } else if (ev.event === "message.read" && ev.payload?.conversation_id) {
        const convId = String(ev.payload.conversation_id);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.sender === "me" ? { ...m, seen: true } : m
                  ),
                }
              : c
          )
        );
      } else if (ev.event === "message.reaction" && ev.payload?.message_id) {
        const convId = String(ev.payload.conversation_id ?? "");
        const msgId = String(ev.payload.message_id);
        const emoji = ev.payload.action === "removed" ? undefined : String(ev.payload.emoji ?? "");
        setConversations((prev) =>
          prev.map((c) =>
            c.id !== convId
              ? c
              : {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === msgId ? { ...m, reaction: emoji } : m
                  ),
                }
          )
        );
      } else if (ev.event === "notification.new") {
        setUnreadNotifications((prev) => prev + 1);
      }
    });
  }, [isAuthenticated, user.id]);

  const logout = useCallback(async () => {
    const { refreshToken } = getStoredTokens();
    try {
      if (refreshToken) {
        await apiFetch("/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      }
    } catch {
      // always clear local session even if server revoke fails
    } finally {
      clearStoredTokens();
      serambiWS.disconnect();
      setIsAuthenticated(false);
      setUser(EMPTY_USER);
      setPosts([]);
      setStories([]);
      setReels([]);
      setConversations([]);
      setNotifications([]);
      setFollowRequests([]);
      router.replace("/login");
    }
  }, [router]);

  const updateUser = useCallback(async (patch: UpdateUserInput) => {
    let avatarMediaId: string | undefined;
    if (patch.avatarFile) {
      const uploaded = await uploadUrlOrFile("", patch.avatarFile, "avatar");
      avatarMediaId = uploaded.mediaId;
    }

    const updated = await apiFetch<OwnProfileDTO>("/users/me", {
      method: "PATCH",
      body: JSON.stringify({
        full_name: patch.fullName,
        username: patch.username,
        bio: patch.bio,
        website: patch.website,
        avatar_media_id: avatarMediaId,
        clear_avatar: patch.clearAvatar ?? false,
      }),
    });
    setUser(mapOwnProfile(updated));
  }, []);

  const updatePrivacy = useCallback(async (isPrivate: boolean) => {
    setUser((prev) => ({ ...prev, isPrivate }));
    try {
      await apiFetch("/users/me/privacy", {
        method: "PATCH",
        body: JSON.stringify({ is_private: isPrivate }),
      });
    } catch (err) {
      setUser((prev) => ({ ...prev, isPrivate: !isPrivate }));
      throw err;
    }
  }, []);

  const loadStorySegments = useCallback(
    async (username: string): Promise<StoryItem | null> => {
      const segs = await apiFetch<StorySegmentDTO[]>(`/stories/${encodeURIComponent(username)}`);
      const mappedSegs = segs.map(mapStorySegmentDTO);
      let found: StoryItem | null = null;
      setStories((prev) => {
        const exists = prev.some((s) => s.username === username);
        if (!exists) {
          const created: StoryItem = {
            username,
            displayName: username === user.username ? "Cerita Anda" : username,
            avatarUrl: user.username === username ? user.avatarUrl : FALLBACK_AVATAR,
            isOwn: username === user.username,
            seen: false,
            timeAgo: "Baru",
            segments: mappedSegs,
          };
          found = created;
          return [...prev, created];
        }
        return prev.map((s) => {
          if (s.username !== username) return s;
          found = { ...s, segments: mappedSegs };
          return found;
        });
      });
      return found;
    },
    [user.avatarUrl, user.username]
  );

  const markStorySeen = useCallback(async (username: string, segmentId?: string) => {
    setStories((prev) =>
      prev.map((s) => (s.username === username && !s.seen ? { ...s, seen: true } : s))
    );
    if (segmentId) {
      await apiFetch(`/stories/${segmentId}/view`, { method: "POST" }).catch(() => undefined);
    }
  }, []);

  const likeStorySegment = useCallback(async (segmentId: string, like: boolean) => {
    await apiFetch(`/stories/${segmentId}/like`, {
      method: like ? "POST" : "DELETE",
    });
  }, []);

  const voteStoryPoll = useCallback(async (segmentId: string, optionId: string) => {
    await apiFetch(`/stories/${segmentId}/vote`, {
      method: "POST",
      body: JSON.stringify({ option_id: optionId }),
    });
  }, []);

  const replyStory = useCallback(async (segmentId: string, content: string) => {
    await apiFetch(`/stories/${segmentId}/reply`, {
      method: "POST",
      body: JSON.stringify({ content: content.trim() }),
    });
  }, []);

  const loadMyProfileTab = useCallback(
    async (tab: "grid" | "reels" | "repost" | "tagged") => {
      const tiles = await apiFetch<ProfilePostTileDTO[]>(`/users/me/posts?tab=${tab}&limit=24`);
      setMyPostTiles((prev) => ({ ...prev, [tab]: tiles }));
    },
    []
  );

  const toggleLikePost = useCallback(
    async (postId: string) => {
      const current = posts.find((p) => p.id === postId);
      if (!current) return;
      const nextLiked = !current.isLiked;
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, isLiked: nextLiked, likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)) }
            : p
        )
      );
      try {
        await apiFetch(`/posts/${postId}/like`, { method: nextLiked ? "POST" : "DELETE" });
      } catch {
        setPosts((prev) => prev.map((p) => (p.id === postId ? current : p)));
      }
    },
    [posts]
  );

  const toggleSavePost = useCallback(
    async (postId: string) => {
      const current = posts.find((p) => p.id === postId);
      if (!current) return;
      const nextSaved = !current.isSaved;
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, isSaved: nextSaved } : p))
      );
      try {
        await apiFetch(`/posts/${postId}/save`, { method: nextSaved ? "POST" : "DELETE" });
      } catch {
        setPosts((prev) => prev.map((p) => (p.id === postId ? current : p)));
      }
    },
    [posts]
  );

  const loadComments = useCallback(
    async (kind: CommentTargetKind, targetId: string, sort: "top" | "newest" = "top") => {
      const path =
        kind === "reel"
          ? `/reels/${targetId}/comments?sort=${sort}&limit=30`
          : `/posts/${targetId}/comments?sort=${sort}&limit=30`;
      const rows = await apiFetch<CommentDTO[]>(path);
      const mapped = rows.map(mapCommentDTO);
      if (kind === "reel") {
        setReels((prev) => prev.map((r) => (r.id === targetId ? { ...r, comments: mapped } : r)));
      } else {
        setPosts((prev) => prev.map((p) => (p.id === targetId ? { ...p, comments: mapped } : p)));
      }
    },
    []
  );

  const addComment = useCallback(
    async (kind: CommentTargetKind, targetId: string, content: string, replyToId?: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const path = kind === "reel" ? `/reels/${targetId}/comments` : `/posts/${targetId}/comments`;
      const created = await apiFetch<CommentDTO>(path, {
        method: "POST",
        body: JSON.stringify({ parent_id: replyToId ?? null, content: trimmed }),
      });
      const mapped = mapCommentDTO(created);

      if (kind === "reel") {
        setReels((prev) =>
          prev.map((r) =>
            r.id === targetId
              ? {
                  ...r,
                  commentsCount: r.commentsCount + 1,
                  comments: appendCommentLocally(r.comments, mapped, replyToId),
                }
              : r
          )
        );
      } else {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === targetId
              ? {
                  ...p,
                  commentCount: p.commentCount + 1,
                  comments: appendCommentLocally(p.comments, mapped, replyToId),
                }
              : p
          )
        );
      }
    },
    []
  );

  const toggleLikeComment = useCallback(
    async (kind: CommentTargetKind, targetId: string, commentId: string) => {
      let targetLiked = true;
      if (kind === "reel") {
        setReels((prev) =>
          prev.map((r) => {
            if (r.id !== targetId) return r;
            const res = toggleCommentLikeInList(r.comments, commentId);
            targetLiked = res.targetLiked;
            return { ...r, comments: res.next };
          })
        );
      } else {
        setPosts((prev) =>
          prev.map((p) => {
            if (p.id !== targetId) return p;
            const res = toggleCommentLikeInList(p.comments, commentId);
            targetLiked = res.targetLiked;
            return { ...p, comments: res.next };
          })
        );
      }
      await apiFetch(`/comments/${commentId}/like`, {
        method: targetLiked ? "POST" : "DELETE",
      }).catch(() => undefined);
    },
    []
  );

  const handleFollowRequest = useCallback(async (id: string, accept = true) => {
    const action = accept ? "accept" : "reject";
    await apiFetch(`/follow-requests/${id}/${action}`, { method: "POST" });
    setFollowRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const toggleFollowBack = useCallback(
    async (notifId: string) => {
      const item = notifications.find((n) => n.id === notifId);
      if (!item || !item.followStatus) return;
      const shouldFollow = item.followStatus === "follow-back";
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notifId
            ? { ...n, followStatus: shouldFollow ? "following" : "follow-back" }
            : n
        )
      );
      try {
        await apiFetch(`/users/${encodeURIComponent(item.username)}/follow`, {
          method: shouldFollow ? "POST" : "DELETE",
        });
      } catch {
        setNotifications((prev) => prev.map((n) => (n.id === notifId ? item : n)));
      }
    },
    [notifications]
  );

  const clearUnreadNotifications = useCallback(async () => {
    setUnreadNotifications(0);
    await apiFetch("/notifications/mark-read", {
      method: "POST",
      body: JSON.stringify({ notification_ids: [] }),
    }).catch(() => undefined);
  }, []);

  const updateCreateDraft = useCallback((patch: Partial<CreateDraft>) => {
    setCreateDraft((prev) => ({
      ...prev,
      ...patch,
      files: patch.files ? { ...prev.files, ...patch.files } : prev.files,
    }));
  }, []);

  const publishPost = useCallback(
    async (input: PublishPostInput): Promise<CreateContentMode> => {
      const mediaList =
        createDraft.media.length > 0
          ? createDraft.media
          : [{ url: MEDIA.keramik, alt: "Unggahan baru Serambi" }];

      if (createDraft.mode === "Cerita") {
        const uploaded = await uploadUrlOrFile(
          mediaList[0].url,
          createDraft.files?.[mediaList[0].url],
          "story_media"
        );
        await apiFetch("/stories", {
          method: "POST",
          body: JSON.stringify({
            media_id: uploaded.mediaId,
            music_title: input.musicTitle ?? "",
            audience: input.audience,
          }),
        });
        const storyRes = await apiFetch<StoryFeedUserDTO[]>("/stories/feed");
        setStories(storyRes.map((s) => mapStoryFeedUserDTO(s, user.username)));
        return "Cerita";
      }

      if (createDraft.mode === "Reels") {
        const uploaded = await uploadUrlOrFile(
          mediaList[0].url,
          createDraft.files?.[mediaList[0].url],
          "reel_video"
        );
        const created = await apiFetch<ReelDTO>("/reels", {
          method: "POST",
          body: JSON.stringify({
            media_id: uploaded.mediaId,
            caption: input.caption.trim() || "Reel baru di Serambi.",
            audio_title: input.musicTitle || "Suara asli · Studio Serambi",
          }),
        });
        setReels((prev) => [mapReelDTO(created), ...prev]);
        return "Reels";
      }

      const uploadedAll = await Promise.all(
        mediaList.map((m) =>
          uploadUrlOrFile(m.url, createDraft.files?.[m.url], "post_image").then((res) => ({
            media_id: res.mediaId,
            alt_text: m.alt,
          }))
        )
      );

      const created = await apiFetch<PostDTO>("/posts", {
        method: "POST",
        body: JSON.stringify({
          media_items: uploadedAll,
          caption: input.caption.trim() || "Cerita baru di Serambi.",
          hashtags: extractHashtags(input.caption),
          location: input.location,
          music_title: input.musicTitle ?? "",
          filter_id: createDraft.filterId,
          filter_intensity: createDraft.filterIntensity,
          audience: input.audience,
          hide_like_count: input.hideLikeCount ?? false,
          status: input.status ?? "published",
        }),
      });
      if ((input.status ?? "published") === "published") {
        setPosts((prev) => [mapPostDTO(created), ...prev]);
        setUser((prev) => ({ ...prev, postsCount: prev.postsCount + 1 }));
      }
      return "Postingan";
    },
    [createDraft, user.username]
  );

  const loadReels = useCallback(async (mode: "all" | "friends") => {
    const rows = await apiFetch<ReelDTO[]>(`/reels/feed?mode=${mode}&limit=15`);
    setReels(rows.map(mapReelDTO));
  }, []);

  const toggleLikeReel = useCallback(
    async (reelId: string) => {
      const current = reels.find((r) => r.id === reelId);
      if (!current) return;
      const nextLiked = !current.isLiked;
      setReels((prev) =>
        prev.map((r) =>
          r.id === reelId
            ? {
                ...r,
                isLiked: nextLiked,
                likesCount: Math.max(0, r.likesCount + (nextLiked ? 1 : -1)),
              }
            : r
        )
      );
      try {
        await apiFetch(`/reels/${reelId}/like`, { method: nextLiked ? "POST" : "DELETE" });
      } catch {
        setReels((prev) => prev.map((r) => (r.id === reelId ? current : r)));
      }
    },
    [reels]
  );

  const toggleSaveReel = useCallback(
    async (reelId: string) => {
      const current = reels.find((r) => r.id === reelId);
      if (!current) return;
      const nextSaved = !current.isSaved;
      setReels((prev) =>
        prev.map((r) => (r.id === reelId ? { ...r, isSaved: nextSaved } : r))
      );
      try {
        await apiFetch(`/reels/${reelId}/save`, { method: nextSaved ? "POST" : "DELETE" });
      } catch {
        setReels((prev) => prev.map((r) => (r.id === reelId ? current : r)));
      }
    },
    [reels]
  );

  const toggleFollowReel = useCallback(
    async (reelId: string) => {
      const current = reels.find((r) => r.id === reelId);
      if (!current) return;
      const nextFollowing = !current.isFollowing;
      setReels((prev) =>
        prev.map((r) =>
          r.username === current.username ? { ...r, isFollowing: nextFollowing } : r
        )
      );
      try {
        await apiFetch(`/users/${encodeURIComponent(current.username)}/follow`, {
          method: nextFollowing ? "POST" : "DELETE",
        });
      } catch {
        setReels((prev) => prev.map((r) => (r.id === reelId ? current : r)));
      }
    },
    [reels]
  );

  const updateOwnNote = useCallback(
    async (text: string) => {
      const trimmed = text.trim().slice(0, 60);
      if (!trimmed) return;
      const saved = await apiFetch<NoteDTO>("/notes/me", {
        method: "PUT",
        body: JSON.stringify({ content: trimmed }),
      });
      setNotes((prev) =>
        prev.map((n) => (n.isOwn ? mapNoteDTO(saved, user.id) : n))
      );
    },
    [user.id]
  );

  const loadConversationMessages = useCallback(
    async (threadId: string) => {
      const rows = await apiFetch<MessageDTO[]>(`/conversations/${threadId}/messages?limit=40`);
      const ordered = [...rows].reverse().map((m) => mapMessageDTO(m, user.id));
      setConversations((prev) =>
        prev.map((c) => (c.id === threadId ? { ...c, messages: ordered } : c))
      );
    },
    [user.id]
  );

  const openDirectConversation = useCallback(
    async (recipientId: string): Promise<string> => {
      const res = await apiFetch<{ conversation_id: string }>("/conversations/direct", {
        method: "POST",
        body: JSON.stringify({ recipient_id: recipientId }),
      });
      const convPrimary = await apiFetch<ConversationDTO[]>("/conversations?tab=primary&limit=20").catch(
        () => [] as ConversationDTO[]
      );
      if (convPrimary.length > 0) {
        setConversations((prev) => {
          const map = new Map(prev.map((c) => [c.id, c]));
          for (const c of convPrimary) {
            const existing = map.get(c.id);
            map.set(c.id, {
              ...mapConversationDTO(c),
              messages: existing?.messages ?? [],
            });
          }
          return Array.from(map.values());
        });
      }
      return res.conversation_id;
    },
    []
  );

  const sendMessage = useCallback(
    async (
      threadId: string,
      text: string,
      opts?: { msgType?: "text" | "photo" | "voice"; file?: File }
    ) => {
      const trimmed = text.trim();
      const msgType = opts?.msgType ?? "text";
      if (msgType === "text" && !trimmed) return;

      let mediaId: string | undefined;
      if (opts?.file) {
        const kind = msgType === "voice" ? "voice_note" : "chat_media";
        const uploaded = await uploadUrlOrFile("", opts.file, kind);
        mediaId = uploaded.mediaId;
      }

      const created = await apiFetch<MessageDTO>(`/conversations/${threadId}/messages`, {
        method: "POST",
        body: JSON.stringify({
          msg_type: msgType,
          body: trimmed,
          media_id: mediaId,
        }),
      });
      const mapped = mapMessageDTO(created, user.id);

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== threadId) return c;
          const dup = c.messages.some((m) => m.id === mapped.id);
          return {
            ...c,
            unread: false,
            preview: trimmed || "Lampiran media",
            timeLabel: "Baru",
            messages: dup ? c.messages : [...c.messages, mapped],
          };
        })
      );
    },
    [user.id]
  );

  const markConversationRead = useCallback(async (threadId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === threadId && c.unread ? { ...c, unread: false } : c))
    );
    await apiFetch(`/conversations/${threadId}/read`, { method: "POST" }).catch(() => undefined);
  }, []);

  const toggleMessageReaction = useCallback(
    async (threadId: string, messageId: string, emoji: string) => {
      const res = await apiFetch<{ action: "set" | "removed" }>(
        `/messages/${messageId}/reactions`,
        {
          method: "POST",
          body: JSON.stringify({ emoji }),
        }
      );
      setConversations((prev) =>
        prev.map((c) =>
          c.id !== threadId
            ? c
            : {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId
                    ? { ...m, reaction: res.action === "removed" ? undefined : emoji }
                    : m
                ),
              }
        )
      );
    },
    []
  );

  const batchShare = useCallback(
    async (
      targetType: "post" | "reel",
      targetId: string,
      recipientIds: string[],
      note?: string
    ) => {
      await apiFetch("/messages/batch-share", {
        method: "POST",
        body: JSON.stringify({
          target_type: targetType,
          target_id: targetId,
          recipient_ids: recipientIds,
          note: note?.trim() ?? "",
        }),
      });
    },
    []
  );

  const recordShare = useCallback(async (targetType: "post" | "reel", targetId: string) => {
    if (targetType === "post") {
      await apiFetch(`/posts/${targetId}/share`, { method: "POST" }).catch(() => undefined);
    }
  }, []);

  return (
    <SerambiContext.Provider
      value={{
        authReady,
        isAuthenticated,
        refreshSession: bootstrapSession,
        logout,
        user,
        updateUser,
        updatePrivacy,
        stories,
        loadStorySegments,
        markStorySeen,
        likeStorySegment,
        voteStoryPoll,
        replyStory,
        posts,
        myPostTiles,
        loadMyProfileTab,
        highlights,
        toggleLikePost,
        toggleSavePost,
        loadComments,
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
        loadReels,
        toggleLikeReel,
        toggleSaveReel,
        toggleFollowReel,
        notes,
        updateOwnNote,
        conversations,
        loadConversationMessages,
        openDirectConversation,
        sendMessage,
        markConversationRead,
        toggleMessageReaction,
        batchShare,
        recordShare,
      }}
    >
      <Suspense fallback={null}>
        <AuthRedirectGuard authReady={authReady} isAuthenticated={isAuthenticated} />
      </Suspense>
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
