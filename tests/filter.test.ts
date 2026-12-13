import { describe, expect, test } from "bun:test";
import { filterName } from "../supabase/functions/leaderboard-submit/filter";

describe("name filter", () => {
  test("keeps normal names", () => {
    for (const name of ["Sensei", "Cassie", "Uhehe", "gacha victim", "アロナ", "Arona_01"]) {
      expect(filterName(name)).toBe(name);
    }
  });

  test("tidies whitespace", () => {
    expect(filterName("  Sensei \n  Arona\t")).toBe("Sensei Arona");
  });

  test("censors profanity", () => {
    for (const name of ["shit", "sh1t", "FUCK you", "f u c k"]) {
      expect(filterName(name)).toBe("****");
    }
  });

  test("rejects symbols, emoji and extra blocked words", () => {
    expect(filterName("hi \u{1F980}")).toBeNull();
    expect(filterName("<b>")).toBeNull();
    expect(filterName("my BadWord", ["badword"])).toBeNull();
  });
});
