import { describe, it, expect } from "vitest";
import { searchEntries, sortEntries } from "../src/vault/query";

describe("Day 4: search + sort", () => {
  const entries = [
    { id: "1", name: "GitHub", tags: ["dev"], updatedAt: 10 },
    { id: "2", name: "Gmail", tags: ["personal"], updatedAt: 20 },
    { id: "3", name: "GitLab", tags: ["dev"], updatedAt: 15 }
  ] as any;

  it("search by name substring", () => {
    const r = searchEntries(entries, "git");
    expect(r.map(x => x.name).sort()).toEqual(["GitHub", "GitLab"]);
  });

  it("search by tag", () => {
    const r = searchEntries(entries, "", "dev");
    expect(r.length).toBe(2);
  });

  it("sort by updated desc", () => {
    const r = sortEntries(entries, "updatedDesc");
    expect(r[0].id).toBe("2");
  });

  it("sort by name asc", () => {
    const r = sortEntries(entries, "nameAsc");
    expect(r.map(x => x.name)).toEqual(["GitHub", "GitLab", "Gmail"]);
  });
});
