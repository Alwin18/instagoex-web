import type {
  ChatMessage,
  CommentItem,
  ConversationItem,
  FollowRequestItem,
  NoteItem,
  NotificationItem,
  PostItem,
  ReelItem,
  StoryItem,
  StorySegment,
} from "@/lib/mock-serambi";
import { buildFilterCss, formatCompactCountId } from "@/lib/serambi-helpers";

export type CursorMeta = {
  next_cursor?: string;
  has_more: boolean;
  limit: number;
  unread_count?: number;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: CursorMeta;
  code?: string;
  errors?: Record<string, string[]>;
};

export type MediaKind =
  | "avatar"
  | "post_image"
  | "story_media"
  | "reel_video"
  | "chat_media"
  | "voice_note";

export type AuthUserSummary = {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  is_private: boolean;
};

export type AuthPayload = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: AuthUserSummary;
};

export type RefreshPayload = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

export type OwnProfileDTO = {
  id: string;
  username: string;
  full_name: string;
  email: string;
  bio: string;
  website: string;
  avatar_url: string | null;
  is_private: boolean;
  is_verified: boolean;
  posts_count: number;
  followers_count: number;
  following_count: number;
  has_active_story: boolean;
};

export type PostDTO = {
  id: string;
  author: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string | null;
    has_active_story: boolean;
    has_unseen_story: boolean;
    is_close_friend: boolean;
  };
  location: string;
  caption: string;
  hashtags: string[];
  category?: string | null;
  music_title: string;
  filter_id: string;
  filter_intensity: number;
  media: {
    media_id: string;
    url: string;
    width: number;
    height: number;
    alt_text: string;
  }[];
  likes_count: number;
  comments_count: number;
  shares_count: number;
  reposts_count: number;
  hide_like_count: boolean;
  is_liked: boolean;
  is_saved: boolean;
  is_reposted: boolean;
  top_comment?: { username: string; content: string } | null;
  created_at: string;
};

export type CommentDTO = {
  id: string;
  username: string;
  avatar_url: string | null;
  is_creator: boolean;
  is_pinned: boolean;
  content: string;
  gif_url?: string | null;
  likes_count: number;
  is_liked: boolean;
  replies: {
    id: string;
    username: string;
    avatar_url: string | null;
    is_creator: boolean;
    content: string;
    gif_url?: string | null;
    likes_count: number;
    is_liked: boolean;
    created_at: string;
  }[];
  created_at: string;
};

export type StoryFeedUserDTO = {
  user_id: string;
  username: string;
  avatar_url: string | null;
  has_unseen: boolean;
  is_close_friend: boolean;
  latest_at: string;
};

export type StorySegmentDTO = {
  id: string;
  media_url: string;
  media_type: string;
  music_title: string;
  created_at: string;
  expires_at: string;
  is_liked: boolean;
  poll?: {
    id: string;
    question: string;
    options: { id: string; label: string; votes_count: number }[];
    user_voted_option_id?: string | null;
  } | null;
};

export type HighlightSummaryDTO = {
  id: string;
  title: string;
  cover_url: string | null;
  stories_count: number;
};

export type ReelDTO = {
  id: string;
  author: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string | null;
  };
  video_url: string;
  poster_url?: string | null;
  caption: string;
  category?: string | null;
  audio_title: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  reposts_count: number;
  is_liked: boolean;
  is_saved: boolean;
  is_reposted: boolean;
  is_following_author: boolean;
  created_at: string;
};

export type ExploreTileDTO = {
  target_type: "post" | "reel";
  target_id: string;
  tile_kind: "photo" | "carousel" | "reel";
  thumbnail_url: string;
  aspect: string;
};

export type SearchResponseDTO = {
  users: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string | null;
    is_following: boolean;
  }[];
  tags: { tag: string; posts_count: number }[];
  posts: { id: string; thumbnail_url: string; tile_kind: string }[];
};

export type NotificationDTO = {
  id: string;
  notif_type: string;
  actor: {
    id: string;
    username: string;
    avatar_url: string | null;
    is_following: boolean;
  };
  post_id?: string | null;
  reel_id?: string | null;
  comment_id?: string | null;
  story_id?: string | null;
  target_thumbnail_url?: string | null;
  snippet?: string;
  is_read: boolean;
  created_at: string;
};

export type FollowRequestDTO = {
  request_id: string;
  requester: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string | null;
  };
  created_at: string;
};

export type NoteDTO = {
  user_id: string;
  username: string;
  avatar_url: string | null;
  content: string;
  music_title: string;
  expires_at: string;
};

export type ConversationDTO = {
  id: string;
  peer: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string | null;
    is_online: boolean;
    has_active_story: boolean;
  };
  last_message_preview: string;
  last_message_at: string;
  unread_count: number;
  bucket: "primary" | "general" | "requests";
};

export type MessageDTO = {
  id: string;
  sender_id: string;
  msg_type: "text" | "photo" | "voice" | "post_share" | "reel_share" | "story_reply";
  body: string;
  media_url?: string | null;
  shared_post_id?: string | null;
  shared_reel_id?: string | null;
  story_id?: string | null;
  reply_to_id?: string | null;
  reply_body?: string;
  reactions: { emoji: string; count: number; user_reacted: boolean }[];
  created_at: string;
};

export type ProfilePostTileDTO = {
  id: string;
  tile_kind: "photo" | "carousel" | "reel";
  thumbnail_url: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
};

export type LiveDetailDTO = {
  id: string;
  host: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string | null;
  };
  title: string;
  playback_url: string;
  status: string;
  viewer_count: number;
  pinned_comment?: {
    id: string;
    username: string;
    avatar_url: string | null;
    content: string;
    is_pinned: boolean;
    created_at: string;
  } | null;
  recent_comments: {
    id: string;
    username: string;
    avatar_url: string | null;
    content: string;
    is_pinned: boolean;
    created_at: string;
  }[];
  started_at: string;
};

export const FALLBACK_AVATAR = "/images/avatar-nadia.jpg";
export const FALLBACK_MEDIA = "/images/post-keramik.jpg";

export function formatRelativeTimeId(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Baru";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}j`;
  const days = Math.floor(hrs / 24);
  return `${days}h`;
}

export function formatClockId(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Baru";
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

export function getNotifTimeGroup(iso: string): "Hari ini" | "Minggu ini" | "Sebelumnya" {
  const diffHours = (Date.now() - new Date(iso).getTime()) / 3_600_000;
  if (diffHours < 24) return "Hari ini";
  if (diffHours < 24 * 7) return "Minggu ini";
  return "Sebelumnya";
}

export function mapPostDTO(p: PostDTO): PostItem {
  const ring: PostItem["ring"] = p.author.is_close_friend
    ? "clay"
    : p.author.has_active_story && p.author.has_unseen_story
      ? "primary"
      : "border";
  const filterCss = buildFilterCss(p.filter_id, p.filter_intensity);

  return {
    id: p.id,
    username: p.author.username,
    avatarUrl: p.author.avatar_url || FALLBACK_AVATAR,
    ring,
    location: p.location,
    media:
      p.media.length > 0
        ? p.media.map((m) => ({ url: m.url, alt: m.alt_text || p.caption || "Foto Serambi" }))
        : [{ url: FALLBACK_MEDIA, alt: p.caption || "Foto Serambi" }],
    filterStyle: filterCss === "none" ? undefined : filterCss,
    likes: p.likes_count,
    isLiked: p.is_liked,
    isSaved: p.is_saved,
    caption: p.caption,
    commentCount: p.comments_count,
    topComment: p.top_comment
      ? { username: p.top_comment.username, text: p.top_comment.content }
      : undefined,
    timeAgo: formatRelativeTimeId(p.created_at).toUpperCase(),
    comments: [],
  };
}

export function mapCommentDTO(c: CommentDTO): CommentItem {
  return {
    id: c.id,
    username: c.username,
    avatarUrl: c.avatar_url || FALLBACK_AVATAR,
    isCreator: c.is_creator,
    isPinned: c.is_pinned,
    timeAgo: formatRelativeTimeId(c.created_at),
    content: c.content,
    likes: c.likes_count,
    isLiked: c.is_liked,
    replies: (c.replies ?? []).map((r) => ({
      id: r.id,
      username: r.username,
      avatarUrl: r.avatar_url || FALLBACK_AVATAR,
      isCreator: r.is_creator,
      timeAgo: formatRelativeTimeId(r.created_at),
      content: r.content,
      likes: r.likes_count,
      isLiked: r.is_liked,
    })),
  };
}

export function mapStoryFeedUserDTO(
  s: StoryFeedUserDTO,
  ownUsername: string,
  segments?: StorySegmentDTO[]
): StoryItem {
  const isOwn = s.username === ownUsername;
  return {
    username: s.username,
    displayName: isOwn ? "Cerita Anda" : s.username,
    avatarUrl: s.avatar_url || FALLBACK_AVATAR,
    isOwn,
    isCloseFriend: s.is_close_friend,
    seen: !s.has_unseen,
    timeAgo: formatRelativeTimeId(s.latest_at),
    segments: (segments ?? []).map(mapStorySegmentDTO),
  };
}

export function mapStorySegmentDTO(seg: StorySegmentDTO): StorySegment {
  return {
    id: seg.id,
    imageUrl: seg.media_url || FALLBACK_MEDIA,
    alt: seg.music_title ? `Cerita — ${seg.music_title}` : "Cerita Serambi",
    music: seg.music_title
      ? { title: seg.music_title, artist: "Serambi Audio", coverUrl: seg.media_url || FALLBACK_MEDIA }
      : undefined,
    poll: seg.poll
      ? {
          question: seg.poll.question,
          options: seg.poll.options.map((o) => ({
            id: o.id,
            label: o.label,
            votes: o.votes_count,
          })),
        }
      : undefined,
  };
}

export function mapReelDTO(r: ReelDTO): ReelItem {
  return {
    id: r.id,
    username: r.author.username,
    avatarUrl: r.author.avatar_url || FALLBACK_AVATAR,
    imageUrl: r.poster_url || r.video_url || FALLBACK_MEDIA,
    alt: r.caption || `Reel ${r.author.username}`,
    caption: r.caption,
    audioTitle: r.audio_title || "Suara Asli · Serambi",
    likesCount: r.likes_count,
    isLiked: r.is_liked,
    isSaved: r.is_saved,
    isFollowing: r.is_following_author,
    commentsCount: r.comments_count,
    repostsCount: r.reposts_count,
    sharesDisplay: formatCompactCountId(r.shares_count),
    friendsMode: r.is_following_author,
    comments: [],
  };
}

export function mapNotificationDTO(n: NotificationDTO): NotificationItem {
  const actionMap: Record<string, string> = {
    like: "menyukai kiriman Anda.",
    comment: n.snippet ? `berkomentar: "${n.snippet}"` : "mengomentari kiriman Anda.",
    follow: "mulai mengikuti Anda.",
    follow_request: "ingin mengikuti Anda.",
    mention: "menyebut Anda dalam kiriman.",
    repost: "memposting ulang kiriman Anda.",
  };

  return {
    id: n.id,
    group: getNotifTimeGroup(n.created_at),
    username: n.actor.username,
    avatarUrl: n.actor.avatar_url || FALLBACK_AVATAR,
    actionText: actionMap[n.notif_type] ?? (n.snippet || "berinteraksi dengan Anda."),
    timeAgo: formatRelativeTimeId(n.created_at),
    thumbnailUrl: n.target_thumbnail_url || undefined,
    thumbnailAlt: "Media terkait notifikasi",
    followStatus:
      n.notif_type === "follow" || n.notif_type === "follow_request"
        ? n.actor.is_following
          ? "following"
          : "follow-back"
        : undefined,
  };
}

export function mapFollowRequestDTO(fr: FollowRequestDTO): FollowRequestItem {
  return {
    id: fr.request_id,
    username: fr.requester.username,
    avatarUrl: fr.requester.avatar_url || FALLBACK_AVATAR,
  };
}

export function mapNoteDTO(n: NoteDTO, ownUserId: string): NoteItem {
  return {
    id: n.user_id,
    username: n.username,
    label: n.user_id === ownUserId ? "Catatan Anda" : n.username,
    avatarUrl: n.avatar_url || FALLBACK_AVATAR,
    text: n.content,
    isOwn: n.user_id === ownUserId,
  };
}

export function mapConversationDTO(c: ConversationDTO): ConversationItem {
  const tabMap: Record<ConversationDTO["bucket"], ConversationItem["tab"]> = {
    primary: "Utama",
    general: "Umum",
    requests: "Permintaan",
  };
  return {
    id: c.id,
    peerId: c.peer.id,
    name: c.peer.full_name || c.peer.username,
    username: c.peer.username,
    avatarUrl: c.peer.avatar_url || FALLBACK_AVATAR,
    isOnline: c.peer.is_online,
    hasActiveStory: c.peer.has_active_story,
    unread: c.unread_count > 0,
    tab: tabMap[c.bucket] ?? "Utama",
    preview: c.last_message_preview || "Mulai percakapan",
    timeLabel: c.last_message_at ? formatRelativeTimeId(c.last_message_at) : "Baru",
    messages: [],
  } as ConversationItem & { peerId?: string };
}

export function mapMessageDTO(m: MessageDTO, ownUserId: string): ChatMessage {
  const sender = m.sender_id === ownUserId ? ("me" as const) : ("them" as const);
  const time = formatClockId(m.created_at);
  const reaction = m.reactions?.[0]?.emoji;

  if (m.msg_type === "photo" && m.media_url) {
    return {
      id: m.id,
      sender,
      type: "photo",
      photoUrl: m.media_url,
      photoAlt: m.body || "Foto kiriman",
      time,
      seen: false,
      reaction,
    };
  }

  if (m.msg_type === "voice") {
    return {
      id: m.id,
      sender,
      type: "voice",
      voiceDuration: "0:12",
      time,
      seen: false,
      reaction,
    };
  }

  if (m.msg_type === "post_share" || m.msg_type === "reel_share") {
    return {
      id: m.id,
      sender,
      type: "post_share",
      sharedPost: {
        author: m.shared_post_id || m.shared_reel_id ? "Serambi" : "Konten",
        authorAvatar: FALLBACK_AVATAR,
        imageUrl: m.media_url || FALLBACK_MEDIA,
        caption: m.body || "Konten tidak tersedia",
      },
      time,
      seen: false,
      reaction,
    };
  }

  return {
    id: m.id,
    sender,
    type: "text",
    text: m.body || "Konten tidak tersedia",
    time,
    seen: false,
    reaction,
  };
}
