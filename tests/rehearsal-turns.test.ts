import { describe, expect, it } from "vitest";
import { lessons } from "../content/conversations";
import { rehearsalTurns } from "../content/pilot-conversations";

describe("conversation rehearsal", () => {
  it("rehearses the complete tea stall dialogue in order", () => {
    const tea = lessons.find((lesson) => lesson.id === "tea")!;
    expect(rehearsalTurns(tea)).toEqual([
      { id: "tea", partner: false },
      { id: "sugar", partner: true },
      { id: "noThanks", partner: false },
      { id: "withoutSugar", partner: true },
      { id: "ask-for-bill-partner", partner: true },
      { id: "glassWater", partner: false },
      { id: "twentyRupees", partner: true },
      { id: "hereThanks", partner: false },
    ]);
  });

  it("uses the selected scenario’s own turns when it has no spoken pilot", () => {
    const market = lessons.find((lesson) => lesson.id === "market")!;
    expect(rehearsalTurns(market).map(({ id }) => id)).toEqual([
      "price",
      "lower",
      "take",
    ]);
  });
});
