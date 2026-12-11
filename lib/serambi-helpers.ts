export type AuthErrors = Partial<
  Record<"fullName" | "username" | "email" | "identifier" | "password", string>
>;

/** Validasi field form masuk dan daftar akun Serambi. */
export function validateAuthFields(input: {
  mode: "login" | "register";
  fullName: string;
  username: string;
  email: string;
  identifier: string;
  password: string;
}): AuthErrors {
  const next: AuthErrors = {};

  if (input.mode === "register") {
    if (!input.fullName.trim()) {
      next.fullName = "Nama lengkap wajib diisi.";
    }
    const cleanUsername = input.username.trim();
    if (!cleanUsername) {
      next.username = "Nama pengguna wajib diisi.";
    } else if (!/^[a-z0-9._]{3,30}$/.test(cleanUsername)) {
      next.username = "Gunakan 3–30 huruf kecil, angka, titik, atau garis bawah.";
    }
    if (!input.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
      next.email = "Masukkan alamat email yang valid.";
    }
  } else if (!input.identifier.trim()) {
    next.identifier = "Masukkan nama pengguna atau email Anda.";
  }

  if (input.password.length < 8) {
    next.password = "Kata sandi minimal 8 karakter.";
  }

  return next;
}

/** Menghasilkan string CSS `filter` untuk preset dan intensitas Editor Serambi. */
export function buildFilterCss(filterId: string, intensity: number): string {
  const ratio = Math.max(0, Math.min(100, intensity)) / 100;
  if (ratio === 0 || filterId === "asli") return "none";

  switch (filterId) {
    case "kertas":
      return `grayscale(${ratio}) contrast(${1 + ratio * 0.08})`;
    case "senja":
      return `sepia(${ratio * 0.35}) brightness(${1 + ratio * 0.04})`;
    case "teduh":
      return `saturate(${1 - ratio * 0.35})`;
    case "bumi":
      return `contrast(${1 + ratio * 0.14}) saturate(${1 - ratio * 0.1})`;
    case "serambi":
    default:
      return `contrast(${1 + ratio * 0.05}) sepia(${ratio * 0.12})`;
  }
}

/** Format angka ke standar Indonesia ringkas (mis. 1.284 atau 18,4 rb). */
export function formatCompactCountId(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10_000) return n.toLocaleString("id-ID");
  const thousands = Math.round(n / 100) / 10;
  return `${thousands.toLocaleString("id-ID")} rb`;
}

/** Menghitung ulang persentase polling Story saat pengguna memilih opsi. */
export function computePollResults(
  options: { id: string; label: string; votes: number }[],
  votedOptionId?: string
): { id: string; label: string; percentage: number }[] {
  const adjusted = options.map((opt) => ({
    id: opt.id,
    label: opt.label,
    count: opt.votes + (votedOptionId === opt.id ? 1 : 0),
  }));
  const total = adjusted.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return adjusted.map((item) => ({ id: item.id, label: item.label, percentage: 0 }));
  }

  let remaining = 100;
  return adjusted.map((item, idx) => {
    const pct =
      idx === adjusted.length - 1
        ? remaining
        : Math.round((item.count / total) * 100);
    remaining -= pct;
    return { id: item.id, label: item.label, percentage: pct };
  });
}

/** Menghasilkan daftar indeks dot indikator karusel (maksimal 3 dot terlihat). */
export function getCarouselDotIndices(
  total: number,
  activeIdx: number,
  maxDots = 3
): number[] {
  if (total <= 0 || maxDots <= 0) return [];
  const count = Math.min(total, maxDots);
  const clampedActive = Math.max(0, Math.min(total - 1, activeIdx));
  const start = Math.max(0, Math.min(clampedActive - 1, total - count));
  return Array.from({ length: count }, (_, i) => start + i);
}
