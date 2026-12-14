import { describe, expect, it } from "vitest";

import { BetterMusic } from "../src/index.ts";

describe("better-music", () => {
  it("exports the client credentials factory", () => {
    expect(BetterMusic.withClientCredentials).toBeTypeOf("function");
  });
});
