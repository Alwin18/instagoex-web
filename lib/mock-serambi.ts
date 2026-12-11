export type StorySegment = {
  id: string;
  imageUrl: string;
  alt: string;
  music?: {
    title: string;
    artist: string;
    coverUrl: string;
  };
  poll?: {
    question: string;
    options: { id: string; label: string; votes: number }[];
  };
};

export type StoryItem = {
  username: string;
  displayName: string;
  avatarUrl: string;
  isOwn?: boolean;
  isCloseFriend?: boolean;
  seen?: boolean;
  timeAgo: string;
  segments: StorySegment[];
};

export type CommentReply = {
  id: string;
  username: string;
  avatarUrl: string;
  isCreator?: boolean;
  timeAgo: string;
  content: string;
  likes: number;
  isLiked?: boolean;
};

export type CommentItem = {
  id: string;
  username: string;
  avatarUrl: string;
  isCreator?: boolean;
  isPinned?: boolean;
  timeAgo: string;
  content: string;
  likes: number;
  isLiked?: boolean;
  replies: CommentReply[];
};

export type PostItem = {
  id: string;
  username: string;
  avatarUrl: string;
  ring: "primary" | "clay" | "border";
  location: string;
  media: { url: string; alt: string }[];
  filterStyle?: string;
  likes: number;
  isLiked: boolean;
  isSaved: boolean;
  caption: string;
  commentCount: number;
  topComment?: { username: string; text: string };
  timeAgo: string;
  comments: CommentItem[];
};

export type FriendContact = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
};

export type FollowRequestItem = {
  id: string;
  username: string;
  avatarUrl: string;
};

export type NotificationItem = {
  id: string;
  group: "Hari ini" | "Minggu ini" | "Sebelumnya";
  username: string;
  avatarUrl: string;
  actionText: string;
  timeAgo: string;
  thumbnailUrl?: string;
  thumbnailAlt?: string;
  followStatus?: "follow-back" | "following";
};

export type ProfileMediaItem = {
  id: string;
  imageUrl: string;
  alt: string;
  kind: "photo" | "carousel" | "reel";
};

export const AVATARS = {
  nadia: "/images/avatar-nadia.jpg",
  raka: "/images/avatar-raka.jpg",
  tari: "/images/avatar-tari.jpg",
  dimas: "/images/avatar-dimas.jpg",
  citra: "/images/avatar-citra.jpg",
  // shortcut: memakai foto seduhan kopi lokal untuk bagas.kopi karena kuota generator gambar ke-6 tercapai
  bagas: "/images/post-kopi-jogja-2.jpg",
};

export const MEDIA = {
  kopiJogja1: "/images/post-kopi-jogja-1.jpg",
  kopiJogja2: "/images/post-kopi-jogja-2.jpg",
  uluwatu: "/images/post-uluwatu.jpg",
  keramik: "/images/post-keramik.jpg",
  bungaBandung: "/images/post-bunga-bandung.jpg",
  // shortcut: memakai foto studio Yogyakarta 9:16 lokal untuk batikStudio karena kuota generator gambar tercapai
  batikStudio: "/images/story-tari.jpg",
  arsitektur: "/images/post-arsitektur.jpg",
  tenun: "/images/post-tenun.jpg",
  bakmi: "/images/post-bakmi.jpg",
  senjaJakarta: "/images/post-senja-jakarta.jpg",
  storyTari: "/images/story-tari.jpg",
};

export const INITIAL_USER = {
  username: "nadiaputri.id",
  fullName: "Nadia Putri",
  avatarUrl: AVATARS.nadia,
  bio: "Kurator visual & perajin keramik di Yogyakarta. Menangkap cahaya pagi, kopi, dan cerita lokal.",
  website: "serambi.id/nadiaputri",
  postsCount: 48,
  followersDisplay: "4,2 rb",
  followingCount: 318,
  isPrivate: false,
};

export const INITIAL_STORIES: StoryItem[] = [
  {
    username: "nadiaputri.id",
    displayName: "Cerita Anda",
    avatarUrl: AVATARS.nadia,
    isOwn: true,
    timeAgo: "1j",
    segments: [
      {
        id: "nadia-1",
        imageUrl: MEDIA.keramik,
        alt: "Cangkir keramik buatan tangan di studio Nadia",
      },
    ],
  },
  {
    username: "raka.motret",
    displayName: "raka.motret",
    avatarUrl: AVATARS.raka,
    seen: false,
    timeAgo: "1j",
    segments: [
      {
        id: "raka-1",
        imageUrl: MEDIA.senjaJakarta,
        alt: "Senja di jalur MRT Jakarta",
      },
    ],
  },
  {
    username: "tarilestari",
    displayName: "tarilestari",
    avatarUrl: AVATARS.tari,
    isCloseFriend: true,
    seen: false,
    timeAgo: "2j",
    segments: [
      {
        id: "tari-1",
        imageUrl: MEDIA.kopiJogja1,
        alt: "Kopi susu dan klepon pagi di Yogyakarta",
      },
      {
        id: "tari-2",
        imageUrl: MEDIA.storyTari,
        alt: "Cerita pagi tarilestari di studio keramik Yogyakarta",
        music: {
          title: "Sorai",
          artist: "Nadin Amizah",
          coverUrl: MEDIA.keramik,
        },
        poll: {
          question: "Pagi ini lebih cocok yang mana?",
          options: [
            { id: "kopi", label: "Kopi Susu Gula Aren", votes: 68 },
            { id: "teh", label: "Teh Melati Hangat", votes: 32 },
          ],
        },
      },
      {
        id: "tari-3",
        imageUrl: MEDIA.bungaBandung,
        alt: "Buket bunga segar di sudut meja",
      },
    ],
  },
  {
    username: "dimas.jalan",
    displayName: "dimas.jalan",
    avatarUrl: AVATARS.dimas,
    seen: false,
    timeAgo: "4j",
    segments: [
      {
        id: "dimas-1",
        imageUrl: MEDIA.uluwatu,
        alt: "Tebing Uluwatu saat senja keemasan",
      },
    ],
  },
  {
    username: "citra.dapur",
    displayName: "citra.dapur",
    avatarUrl: AVATARS.citra,
    seen: true,
    timeAgo: "6j",
    segments: [
      {
        id: "citra-1",
        imageUrl: MEDIA.bakmi,
        alt: "Bakmi artisan hangat dari dapur Citra",
      },
    ],
  },
  {
    username: "bagas.kopi",
    displayName: "bagas.kopi",
    avatarUrl: AVATARS.bagas,
    seen: true,
    timeAgo: "9j",
    segments: [
      {
        id: "bagas-1",
        imageUrl: MEDIA.kopiJogja2,
        alt: "Seduhan V60 pagi dari biji Gayo",
      },
    ],
  },
];

export const INITIAL_POSTS: PostItem[] = [
  {
    id: "post-1",
    username: "tarilestari",
    avatarUrl: AVATARS.tari,
    ring: "clay",
    location: "Yogyakarta, Indonesia",
    media: [
      { url: MEDIA.kopiJogja1, alt: "Kopi susu dan klepon di halaman kafe Yogyakarta" },
      { url: MEDIA.kopiJogja2, alt: "Seduhan kopi V60 di meja kayu studio" },
    ],
    likes: 1284,
    isLiked: true,
    isSaved: false,
    caption:
      "Pagi yang tenang di Jogja sebelum studio keramik buka. Kopi susu gula aren dan klepon hangat selalu jadi kombinasi terbaik untuk memulai hari bersama teman-teman serambi.",
    commentCount: 38,
    topComment: { username: "raka.motret", text: "Cahaya paginya hangat sekali, Tar!" },
    timeAgo: "2 JAM LALU",
    comments: [
      {
        id: "c-1",
        username: "tarilestari",
        avatarUrl: AVATARS.tari,
        isCreator: true,
        isPinned: true,
        timeAgo: "2j",
        content:
          "Yang mau mampir ke studio akhir pekan ini, silakan kabari dulu ya biar disiapkan kopi tubruknya!",
        likes: 42,
        isLiked: true,
        replies: [],
      },
      {
        id: "c-2",
        username: "raka.motret",
        avatarUrl: AVATARS.raka,
        timeAgo: "1j",
        content: "Cahaya paginya hangat sekali, Tar! Pakai lensa 35mm kah?",
        likes: 14,
        replies: [
          {
            id: "c-2-1",
            username: "tarilestari",
            avatarUrl: AVATARS.tari,
            isCreator: true,
            timeAgo: "45m",
            content: "Betul Rak! 35mm f/2 pas matahari jam 7 pagi.",
            likes: 5,
          },
        ],
      },
      {
        id: "c-3",
        username: "citra.dapur",
        avatarUrl: AVATARS.citra,
        timeAgo: "30m",
        content: "Kleponnya kelihatan pulen banget, jadi pengen bikin sore ini!",
        likes: 8,
        replies: [],
      },
    ],
  },
  {
    id: "post-2",
    username: "dimas.jalan",
    avatarUrl: AVATARS.dimas,
    ring: "primary",
    location: "Uluwatu, Bali",
    media: [{ url: MEDIA.uluwatu, alt: "Tebing Uluwatu saat senja keemasan" }],
    likes: 3412,
    isLiked: false,
    isSaved: false,
    caption:
      "Angin selatan sore ini tenang sekali di tebing Uluwatu. Ombak datang perlahan sebelum matahari terbenam di balik garis cakrawala.",
    commentCount: 74,
    timeAgo: "5 JAM LALU",
    comments: [
      {
        id: "c-4",
        username: "bagas.kopi",
        avatarUrl: AVATARS.bagas,
        timeAgo: "3j",
        content: "Warna senjanya teduh sekali, Dim!",
        likes: 11,
        replies: [],
      },
    ],
  },
];

export const SHARE_FRIENDS: FriendContact[] = [
  { id: "f-1", username: "tarilestari", displayName: "Tari Lestari", avatarUrl: AVATARS.tari },
  { id: "f-2", username: "raka.motret", displayName: "Raka Pratama", avatarUrl: AVATARS.raka },
  { id: "f-3", username: "citra.dapur", displayName: "Citra Ayu", avatarUrl: AVATARS.citra },
  { id: "f-4", username: "bagas.kopi", displayName: "Bagas W.", avatarUrl: AVATARS.bagas },
  { id: "f-5", username: "dimas.jalan", displayName: "Dimas S.", avatarUrl: AVATARS.dimas },
  { id: "f-6", username: "nadiaputri.id", displayName: "Nadia Putri", avatarUrl: AVATARS.nadia },
];

export const INITIAL_FOLLOW_REQUESTS: FollowRequestItem[] = [
  { id: "req-1", username: "bima.karya", avatarUrl: AVATARS.bagas },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n-1",
    group: "Hari ini",
    username: "raka.motret",
    avatarUrl: AVATARS.raka,
    actionText: "menyukai postingan Anda.",
    timeAgo: "1j",
    thumbnailUrl: MEDIA.kopiJogja1,
    thumbnailAlt: "Thumbnail postingan",
  },
  {
    id: "n-2",
    group: "Hari ini",
    username: "tarilestari",
    avatarUrl: AVATARS.tari,
    actionText: 'berkomentar: "Cangkirnya cakep banget!"',
    timeAgo: "3j",
    thumbnailUrl: MEDIA.keramik,
    thumbnailAlt: "Thumbnail keramik",
  },
  {
    id: "n-3",
    group: "Minggu ini",
    username: "citra.dapur",
    avatarUrl: AVATARS.citra,
    actionText: "mulai mengikuti Anda.",
    timeAgo: "2h",
    followStatus: "follow-back",
  },
  {
    id: "n-4",
    group: "Minggu ini",
    username: "dimas.jalan",
    avatarUrl: AVATARS.dimas,
    actionText: "menyebut Anda dalam cerita.",
    timeAgo: "4h",
    thumbnailUrl: MEDIA.uluwatu,
    thumbnailAlt: "Thumbnail cerita",
  },
  {
    id: "n-5",
    group: "Sebelumnya",
    username: "bagas.kopi",
    avatarUrl: AVATARS.bagas,
    actionText: "mulai mengikuti Anda.",
    timeAgo: "2m",
    followStatus: "following",
  },
  {
    id: "n-6",
    group: "Sebelumnya",
    username: "raka.motret",
    avatarUrl: AVATARS.raka,
    actionText: "menyukai foto arsitektur Anda.",
    timeAgo: "3m",
    thumbnailUrl: MEDIA.arsitektur,
    thumbnailAlt: "Thumbnail arsitektur",
  },
];

export const PROFILE_HIGHLIGHTS = [
  { id: "h-1", label: "Yogyakarta", imageUrl: MEDIA.kopiJogja1, storyUsername: "tarilestari" },
  { id: "h-2", label: "Keramik", imageUrl: MEDIA.keramik, storyUsername: "nadiaputri.id" },
  { id: "h-3", label: "Kopi Pagi", imageUrl: MEDIA.kopiJogja2, storyUsername: "bagas.kopi" },
  { id: "h-4", label: "Bali '26", imageUrl: MEDIA.uluwatu, storyUsername: "dimas.jalan" },
];

export const PROFILE_GALLERY: ProfileMediaItem[] = [
  { id: "g-1", imageUrl: MEDIA.keramik, alt: "Cangkir keramik", kind: "photo" },
  { id: "g-2", imageUrl: MEDIA.kopiJogja1, alt: "Kopi pagi di Yogyakarta", kind: "carousel" },
  { id: "g-3", imageUrl: MEDIA.bungaBandung, alt: "Bunga pasar pagi", kind: "photo" },
  { id: "g-4", imageUrl: MEDIA.batikStudio, alt: "Video batik studio", kind: "reel" },
  { id: "g-5", imageUrl: MEDIA.arsitektur, alt: "Arsitektur tropis", kind: "photo" },
  { id: "g-6", imageUrl: MEDIA.tenun, alt: "Kain tenun", kind: "photo" },
  { id: "g-7", imageUrl: MEDIA.uluwatu, alt: "Uluwatu Bali", kind: "photo" },
  { id: "g-8", imageUrl: MEDIA.bakmi, alt: "Kuliner bakmi", kind: "photo" },
  { id: "g-9", imageUrl: MEDIA.senjaJakarta, alt: "Senja Jakarta", kind: "photo" },
];

export type ExploreTile = {
  id: string;
  imageUrl: string;
  alt: string;
  category: string;
  kind: "photo" | "carousel" | "reel";
  creator: string;
};

export const EXPLORE_CATEGORIES = [
  "Untuk Anda",
  "Fotografi",
  "Kuliner",
  "Arsitektur",
  "Kerajinan",
  "Wisata",
];

export const EXPLORE_TILES: ExploreTile[] = [
  { id: "e-1", imageUrl: MEDIA.bungaBandung, alt: "Pasar bunga pagi Bandung", category: "Fotografi", kind: "photo", creator: "tarilestari" },
  { id: "e-2", imageUrl: MEDIA.batikStudio, alt: "Video proses membatik", category: "Kerajinan", kind: "reel", creator: "tarilestari" },
  { id: "e-3", imageUrl: MEDIA.bakmi, alt: "Bakmi artisan Indonesia", category: "Kuliner", kind: "photo", creator: "citra.dapur" },
  { id: "e-4", imageUrl: MEDIA.kopiJogja1, alt: "Kopi pagi Yogyakarta", category: "Kuliner", kind: "carousel", creator: "bagas.kopi" },
  { id: "e-5", imageUrl: MEDIA.tenun, alt: "Kain tenun Nusantara", category: "Kerajinan", kind: "photo", creator: "tarilestari" },
  { id: "e-6", imageUrl: MEDIA.keramik, alt: "Cangkir keramik handmade", category: "Kerajinan", kind: "photo", creator: "nadiaputri.id" },
  { id: "e-7", imageUrl: MEDIA.arsitektur, alt: "Arsitektur tropis Indonesia", category: "Arsitektur", kind: "photo", creator: "raka.motret" },
  { id: "e-8", imageUrl: MEDIA.senjaJakarta, alt: "Senja di jalur MRT Jakarta", category: "Fotografi", kind: "reel", creator: "raka.motret" },
  { id: "e-9", imageUrl: MEDIA.uluwatu, alt: "Pantai Uluwatu Bali", category: "Wisata", kind: "photo", creator: "dimas.jalan" },
  { id: "e-10", imageUrl: MEDIA.kopiJogja2, alt: "Seduhan kopi V60", category: "Kuliner", kind: "photo", creator: "bagas.kopi" },
  { id: "e-11", imageUrl: MEDIA.bungaBandung, alt: "Buket bunga segar", category: "Fotografi", kind: "photo", creator: "citra.dapur" },
  { id: "e-12", imageUrl: MEDIA.bakmi, alt: "Kuliner Nusantara", category: "Kuliner", kind: "photo", creator: "citra.dapur" },
];

export const GALLERY_MEDIA_ITEMS = [
  { id: "m-1", url: MEDIA.keramik, alt: "Keramik stoneware" },
  { id: "m-2", url: MEDIA.kopiJogja1, alt: "Kopi pagi Jogja" },
  { id: "m-3", url: MEDIA.kopiJogja2, alt: "Seduhan V60" },
  { id: "m-4", url: MEDIA.bungaBandung, alt: "Pasar bunga" },
  { id: "m-5", url: MEDIA.arsitektur, alt: "Arsitektur tropis" },
  { id: "m-6", url: MEDIA.tenun, alt: "Kain tenun" },
  { id: "m-7", url: MEDIA.uluwatu, alt: "Pantai Uluwatu" },
  { id: "m-8", url: MEDIA.bakmi, alt: "Bakmi artisan" },
  { id: "m-9", url: MEDIA.senjaJakarta, alt: "Senja Jakarta" },
];

export const EDITOR_FILTERS = [
  { id: "asli", label: "Asli", cssFilter: "none", thumbClass: "" },
  { id: "serambi", label: "Serambi", cssFilter: "contrast(1.03) saturate(0.95) sepia(0.08)", thumbClass: "" },
  { id: "senja", label: "Senja", cssFilter: "sepia(0.25) brightness(1.02)", thumbClass: "sepia-[.25]" },
  { id: "teduh", label: "Teduh", cssFilter: "saturate(0.75) contrast(0.98)", thumbClass: "saturate-75" },
  { id: "bumi", label: "Bumi", cssFilter: "contrast(1.1) saturate(0.9)", thumbClass: "contrast-105" },
  { id: "kertas", label: "Kertas", cssFilter: "grayscale(1) contrast(1.05)", thumbClass: "grayscale" },
] as const;

export type ReelItem = {
  id: string;
  username: string;
  avatarUrl: string;
  imageUrl: string;
  alt: string;
  caption: string;
  audioTitle: string;
  likesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  isFollowing: boolean;
  commentsCount: number;
  repostsCount: number;
  sharesDisplay: string;
  friendsMode?: boolean;
  comments: CommentItem[];
};

export type NoteItem = {
  id: string;
  username: string;
  label: string;
  avatarUrl: string;
  text: string;
  isOwn?: boolean;
  isOnline?: boolean;
};

export type ChatMessage = {
  id: string;
  sender: "them" | "me";
  type: "text" | "photo" | "voice" | "post_share";
  text?: string;
  time: string;
  replyQuote?: { senderName: string; text: string };
  reaction?: string;
  photoUrl?: string;
  photoAlt?: string;
  voiceDuration?: string;
  sharedPost?: {
    author: string;
    authorAvatar: string;
    imageUrl: string;
    caption: string;
  };
  seen?: boolean;
};

export type ConversationItem = {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  isOnline: boolean;
  unread: boolean;
  timeLabel: string;
  preview: string;
  tab: "Utama" | "Umum" | "Permintaan";
  messages: ChatMessage[];
};

export const INITIAL_REELS: ReelItem[] = [
  {
    id: "reel-1",
    username: "tarilestari",
    avatarUrl: AVATARS.tari,
    imageUrl: MEDIA.batikStudio,
    alt: "Perajin muda membatik motif botani modern di studio Yogyakarta",
    caption:
      "Proses membatik motif daun pakis di atas linen mentah, pelan-pelan dari pagi sampai sore hingga malamnya meresap sempurna.",
    audioTitle: "Suara asli · Gamelan Lo-Fi — Studio Serambi",
    likesCount: 18400,
    isLiked: false,
    isSaved: false,
    isFollowing: false,
    commentsCount: 412,
    repostsCount: 289,
    sharesDisplay: "1,2 rb",
    friendsMode: true,
    comments: [
      {
        id: "rc-1",
        username: "tarilestari",
        avatarUrl: AVATARS.tari,
        isCreator: true,
        isPinned: true,
        timeAgo: "3j",
        content: "Kainnya pakai linen mentah lokal, malam batiknya campur lilin lebah.",
        likes: 64,
        replies: [],
      },
      {
        id: "rc-2",
        username: "citra.dapur",
        avatarUrl: AVATARS.citra,
        timeAgo: "1j",
        content: "Motif daun pakisnya halus banget garis cantingnya!",
        likes: 19,
        replies: [],
      },
    ],
  },
  {
    id: "reel-2",
    username: "raka.motret",
    avatarUrl: AVATARS.raka,
    imageUrl: MEDIA.senjaJakarta,
    alt: "Senja hangat di jalur MRT Jakarta",
    caption:
      "Golden hour di Jakarta Selatan dari jendela kereta sebelum pulang ke studio foto.",
    audioTitle: "Senja Kota · Raka Acoustic Session",
    likesCount: 9200,
    isLiked: true,
    isSaved: false,
    isFollowing: true,
    commentsCount: 164,
    repostsCount: 94,
    sharesDisplay: "640",
    friendsMode: true,
    comments: [
      {
        id: "rc-3",
        username: "dimas.jalan",
        avatarUrl: AVATARS.dimas,
        timeAgo: "2j",
        content: "Cahaya sore di Blok M selalu juara, Rak!",
        likes: 23,
        replies: [],
      },
    ],
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: "note-own",
    username: "nadiaputri.id",
    label: "Catatan Anda",
    avatarUrl: AVATARS.nadia,
    text: "Lagi nyeduh kopi dulu",
    isOwn: true,
  },
  {
    id: "note-raka",
    username: "raka.motret",
    label: "raka.motret",
    avatarUrl: AVATARS.raka,
    text: "Ada yang di Kemang?",
    isOnline: true,
  },
  {
    id: "note-tari",
    username: "tarilestari",
    label: "tarilestari",
    avatarUrl: AVATARS.tari,
    text: "Klotok jam 8 yuk!",
    isOnline: true,
  },
  {
    id: "note-dimas",
    username: "dimas.jalan",
    label: "dimas.jalan",
    avatarUrl: AVATARS.dimas,
    text: "Upload foto Bali bentar",
  },
  {
    id: "note-citra",
    username: "citra.dapur",
    label: "citra.dapur",
    avatarUrl: AVATARS.citra,
    text: "Resep bakmi baru!",
  },
];

export const INITIAL_CONVERSATIONS: ConversationItem[] = [
  {
    id: "tari-lestari",
    name: "Tari Lestari",
    username: "tarilestari",
    avatarUrl: AVATARS.tari,
    isOnline: true,
    unread: true,
    timeLabel: "14:20",
    preview: "Glasir hijau sage-nya baru keluar kiln!",
    tab: "Utama",
    messages: [
      {
        id: "m-1",
        sender: "them",
        type: "text",
        text: "Pagi Nad! Jadi mampir ke studio hari ini?",
        time: "09:14",
      },
      {
        id: "m-2",
        sender: "me",
        type: "text",
        replyQuote: {
          senderName: "Tari Lestari",
          text: "Jadi mampir ke studio hari ini?",
        },
        text: "Jadi dong, aku bawain kopi susu sama klepon ya!",
        time: "09:16",
        reaction: "☕ 1",
      },
      {
        id: "m-3",
        sender: "them",
        type: "photo",
        photoUrl: MEDIA.bungaBandung,
        photoAlt: "Bunga segar untuk meja studio",
        time: "09:20",
      },
      {
        id: "m-4",
        sender: "them",
        type: "voice",
        voiceDuration: "0:18",
        time: "09:22",
      },
      {
        id: "m-5",
        sender: "me",
        type: "post_share",
        time: "09:25",
        sharedPost: {
          author: "tarilestari",
          authorAvatar: AVATARS.tari,
          imageUrl: MEDIA.keramik,
          caption: "Glasir sage baru keluar kiln...",
        },
        seen: true,
      },
    ],
  },
  {
    id: "raka-pratama",
    name: "Raka Pratama",
    username: "raka.motret",
    avatarUrl: AVATARS.raka,
    isOnline: true,
    unread: true,
    timeLabel: "12:45",
    preview: "Mengirim sebuah reel",
    tab: "Utama",
    messages: [
      {
        id: "m-r1",
        sender: "them",
        type: "text",
        text: "Nad, cek reel batik terbaru Tari deh, warnanya cakep banget!",
        time: "12:45",
      },
    ],
  },
  {
    id: "dimas-saputra",
    name: "Dimas Saputra",
    username: "dimas.jalan",
    avatarUrl: AVATARS.dimas,
    isOnline: false,
    unread: false,
    timeLabel: "09:18",
    preview: "Siap, nanti aku kirim file RAW-nya ya",
    tab: "Utama",
    messages: [
      {
        id: "m-d1",
        sender: "them",
        type: "text",
        text: "Siap, nanti aku kirim file RAW-nya ya",
        time: "09:18",
      },
    ],
  },
  {
    id: "citra-ayu",
    name: "Citra Ayu",
    username: "citra.dapur",
    avatarUrl: AVATARS.citra,
    isOnline: true,
    unread: false,
    timeLabel: "Kemarin",
    preview: "Mangkuk keramiknya cantik banget dipakai foto",
    tab: "Utama",
    messages: [
      {
        id: "m-c1",
        sender: "them",
        type: "text",
        text: "Mangkuk keramiknya cantik banget dipakai foto",
        time: "Kemarin",
      },
    ],
  },
  {
    id: "bagas-wicaksono",
    name: "Bagas Wicaksono",
    username: "bagas.kopi",
    avatarUrl: AVATARS.bagas,
    isOnline: false,
    unread: false,
    timeLabel: "2h lalu",
    preview: "Biji Gayo-nya sudah sampai Semarang, terima kasih!",
    tab: "Umum",
    messages: [
      {
        id: "m-b1",
        sender: "them",
        type: "text",
        text: "Biji Gayo-nya sudah sampai Semarang, terima kasih!",
        time: "2h lalu",
      },
    ],
  },
  {
    id: "bima-karya",
    name: "Bima Karya",
    username: "bima.karya",
    avatarUrl: AVATARS.bagas,
    isOnline: false,
    unread: true,
    timeLabel: "1h lalu",
    preview: "Halo Kak Nadia, boleh tanya soal workshop keramik?",
    tab: "Permintaan",
    messages: [
      {
        id: "m-bk1",
        sender: "them",
        type: "text",
        text: "Halo Kak Nadia, boleh tanya soal workshop keramik?",
        time: "1h lalu",
      },
    ],
  },
  {
    id: "studio-senja",
    name: "Studio Senja",
    username: "studio.senja",
    avatarUrl: AVATARS.dimas,
    isOnline: false,
    unread: true,
    timeLabel: "3h lalu",
    preview: "Tertarik kolaborasi pemotretan katalog bulan depan",
    tab: "Permintaan",
    messages: [
      {
        id: "m-ss1",
        sender: "them",
        type: "text",
        text: "Tertarik kolaborasi pemotretan katalog bulan depan",
        time: "3h lalu",
      },
    ],
  },
];

/** Format angka ke standar Indonesia ringkas untuk metrik (mis. 1.284 atau 18,4 rb). */
export function formatCountId(n: number): string {
  return n.toLocaleString("id-ID");
}
