import { describe, expect, it } from "vitest";
import {
  dayKey,
  dueReviewPhrases,
  initialProgress,
  recordPhraseReview,
  restoreProgress,
  scheduleLearnedPhrases,
} from "../lib/learning-progress";
import {
  accountProgressSchema,
  mergeAccountProgress,
} from "../shared/account-progress";

const day = (date: number) => new Date(2027, 0, date, 12);

describe("offline spaced review", () => {
  it("seeds new phrases for tomorrow and advances successful recalls through 3, 7 and 14 days", () => {
    let progress = scheduleLearnedPhrases(initialProgress, ["fine"], day(1));
    expect(dueReviewPhrases(progress, dayKey(day(1)))).toEqual([]);
    expect(dueReviewPhrases(progress, dayKey(day(2)))).toEqual(["fine"]);
    for (const [reviewDate, dueDate] of [
      [2, 5],
      [5, 12],
      [12, 26],
    ]) {
      progress = recordPhraseReview(progress, "fine", true, day(reviewDate));
      expect(progress.reviewSchedule.fine?.due).toBe(dayKey(day(dueDate)));
    }
  });

  it("keeps legacy mistakes and retries weak phrases today without delaying them on lesson completion", () => {
    const legacy = restoreProgress(
      JSON.stringify({ review: ["fine"], completed: ["hello"] }),
    );
    expect(dueReviewPhrases(legacy, dayKey(day(1)))).toEqual(["fine"]);
    const scheduled = scheduleLearnedPhrases(legacy, ["fine", "tea"], day(1));
    expect(dueReviewPhrases(scheduled, dayKey(day(2)))).toEqual([
      "fine",
      "tea",
    ]);
    const missed = recordPhraseReview(scheduled, "fine", false, day(2));
    const recovered = recordPhraseReview(missed, "fine", true, day(2));
    expect(recovered.review).toEqual([]);
    expect(recovered.reviewSchedule.fine?.due).toBe(dayKey(day(3)));
    expect(
      dueReviewPhrases(
        restoreProgress(JSON.stringify(recovered)),
        dayKey(day(2)),
      ),
    ).toEqual(["tea"]);
  });

  it("preserves the newest schedule across sync and accepts clients that lack the new field", () => {
    const baseline = scheduleLearnedPhrases(initialProgress, ["fine"], day(1));
    const newest = recordPhraseReview(baseline, "fine", false, day(4));
    const older = recordPhraseReview(baseline, "fine", true, day(2));
    const merged = mergeAccountProgress(newest, baseline, older);
    expect(merged.reviewSchedule?.fine).toEqual(newest.reviewSchedule.fine);
    const { reviewSchedule: _ignored, ...legacy } = baseline;
    expect(accountProgressSchema.safeParse(legacy).success).toBe(true);
    expect(mergeAccountProgress(newest, legacy, legacy).reviewSchedule).toEqual(
      newest.reviewSchedule,
    );
  });
});
