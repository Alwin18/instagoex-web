import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildFilterCss,
  computePollResults,
  formatCompactCountId,
  getCarouselDotIndices,
  validateAuthFields,
} from "../lib/serambi-helpers.ts";

describe("validateAuthFields", () => {
  it("menolak login saat identifier kosong atau sandi kurang dari 8 karakter", () => {
    const errors = validateAuthFields({
      mode: "login",
      fullName: "",
      username: "",
      email: "",
      identifier: "   ",
      password: "123",
    });

    assert.ok(errors.identifier);
    assert.ok(errors.password);
  });

  it("menerima login valid tanpa error", () => {
    const errors = validateAuthFields({
      mode: "login",
      fullName: "",
      username: "",
      email: "",
      identifier: "nadiaputri.id",
      password: "rahasia123",
    });

    assert.deepEqual(errors, {});
  });

  it("memvalidasi format username dan email saat registrasi", () => {
    const invalid = validateAuthFields({
      mode: "register",
      fullName: "Nadia Putri",
      username: "Nadia!",
      email: "salah-email",
      identifier: "",
      password: "rahasia123",
    });

    assert.ok(invalid.username);
    assert.ok(invalid.email);

    const valid = validateAuthFields({
      mode: "register",
      fullName: "Nadia Putri",
      username: "nadiaputri.id",
      email: "nadia@serambi.id",
      identifier: "",
      password: "rahasia123",
    });

    assert.deepEqual(valid, {});
  });
});

describe("buildFilterCss", () => {
  it("mengembalikan none untuk filter asli atau intensitas 0", () => {
    assert.equal(buildFilterCss("asli", 80), "none");
    assert.equal(buildFilterCss("serambi", 0), "none");
  });

  it("membatasi intensitas 0..100 dan menghasilkan fungsi CSS filter", () => {
    assert.match(buildFilterCss("kertas", 150), /^grayscale\(1\) contrast\(/);
    assert.match(buildFilterCss("senja", 50), /^sepia\(/);
  });
});

describe("formatCompactCountId", () => {
  it("memformat angka kecil, ribuan, dan puluhan ribu sesuai lokal Indonesia", () => {
    assert.equal(formatCompactCountId(0), "0");
    assert.equal(formatCompactCountId(999), "999");
    assert.equal(formatCompactCountId(1284), "1.284");
    assert.equal(formatCompactCountId(18400), "18,4 rb");
    assert.equal(formatCompactCountId(18500), "18,5 rb");
  });
});

describe("computePollResults", () => {
  it("menghitung ulang persentase saat opsi dipilih dan tetap berjumlah 100%", () => {
    const options = [
      { id: "kopi", label: "Kopi", votes: 2 },
      { id: "teh", label: "Teh", votes: 2 },
    ];

    const initial = computePollResults(options);
    assert.deepEqual(
      initial.map((o) => o.percentage),
      [50, 50]
    );

    const afterVote = computePollResults(options, "kopi");
    assert.deepEqual(
      afterVote.map((o) => o.percentage),
      [60, 40]
    );
  });

  it("menangani jumlah vote nol tanpa NaN", () => {
    const empty = computePollResults([
      { id: "a", label: "A", votes: 0 },
      { id: "b", label: "B", votes: 0 },
    ]);

    assert.deepEqual(
      empty.map((o) => o.percentage),
      [0, 0]
    );
  });
});

describe("getCarouselDotIndices", () => {
  it("menampilkan semua dot jika jumlah media <= 3 dan membatasi maksimal 3 dot jika > 3", () => {
    assert.deepEqual(getCarouselDotIndices(2, 0), [0, 1]);
    assert.deepEqual(getCarouselDotIndices(3, 1), [0, 1, 2]);
    assert.deepEqual(getCarouselDotIndices(8, 0), [0, 1, 2]);
    assert.deepEqual(getCarouselDotIndices(8, 3), [2, 3, 4]);
    assert.deepEqual(getCarouselDotIndices(8, 7), [5, 6, 7]);
  });
});
