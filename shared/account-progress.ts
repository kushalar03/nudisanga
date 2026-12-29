import { z } from "zod";

const phraseKey = z.string().regex(/^[A-Za-z0-9-]{1,100}$/);
const ids = z.array(phraseKey).max(3000);
const boundedRecord = (value: object) => Object.keys(value).length <= 3000;
export const reviewEntrySchema = z.object({
  stage: z.number().int().min(-1).max(3),
  due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updatedAt: z.number().int().nonnegative().safe(),
});
export type ReviewEntry = z.infer<typeof reviewEntrySchema>;

export const accountProgressSchema = z.object({
  onboarded: z.boolean(),
  language: z.enum(["en", "hi", "kn"]),
  guideName: z.string().max(18),
  dailyGoal: z.number().int().min(5).max(30).multipleOf(5),
  saved: ids,
  completed: ids,
  activity: z
    .record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.number().positive())
    .refine(boundedRecord),
  review: ids,
  reviewSchedule: z
    .record(phraseKey, reviewEntrySchema)
    .refine(boundedRecord)
    .optional(),
});

export type AccountProgress = z.infer<typeof accountProgressSchema>;

export const initialAccountProgress = {
  onboarded: false,
  language: "en",
  guideName: "Mitra",
  dailyGoal: 5,
  saved: [],
  completed: [],
  activity: {},
  review: [],
  reviewSchedule: {},
} satisfies AccountProgress;

function mergeSelection(remote: string[], before: string[], after: string[]) {
  const previouslySelected = new Set(before);
  const selected = new Set(after);
  const removed = new Set(before.filter((id) => !selected.has(id)));
  return [
    ...new Set([
      ...remote.filter((id) => !removed.has(id)),
      ...after.filter((id) => !previouslySelected.has(id)),
    ]),
  ];
}

export function mergeAccountProgress(
  remote: AccountProgress,
  before: AccountProgress,
  after: AccountProgress,
): AccountProgress {
  const activity = { ...remote.activity };
  for (const [day, minutes] of Object.entries(after.activity)) {
    activity[day] = Math.max(activity[day] ?? 0, minutes);
  }
  const reviewSchedule = { ...remote.reviewSchedule };
  for (const [id, entry] of Object.entries(after.reviewSchedule ?? {})) {
    const old = before.reviewSchedule?.[id];
    if (
      old &&
      entry.updatedAt === old.updatedAt &&
      entry.stage === old.stage &&
      entry.due === old.due
    )
      continue;
    const synced = reviewSchedule[id];
    if (
      !synced ||
      entry.updatedAt > synced.updatedAt ||
      (entry.updatedAt === synced.updatedAt &&
        (entry.due < synced.due ||
          (entry.due === synced.due && entry.stage < synced.stage)))
    )
      reviewSchedule[id] = entry;
  }
  return {
    onboarded: remote.onboarded || after.onboarded,
    language:
      before.language === after.language ? remote.language : after.language,
    guideName:
      before.guideName === after.guideName ? remote.guideName : after.guideName,
    dailyGoal:
      before.dailyGoal === after.dailyGoal ? remote.dailyGoal : after.dailyGoal,
    completed: [...new Set([...remote.completed, ...after.completed])],
    saved: mergeSelection(remote.saved, before.saved, after.saved),
    review: mergeSelection(remote.review, before.review, after.review),
    ...(remote.reviewSchedule || after.reviewSchedule
      ? { reviewSchedule }
      : {}),
    activity,
  };
}
