import {
  courseLevels,
  languageNames,
  lessons,
  phrases,
  type Lang,
  type PhraseId,
} from "../content/conversations";
import {
  initialAccountProgress,
  reviewEntrySchema,
  type ReviewEntry,
} from "../shared/account-progress";

export type LearningProgress = {
  onboarded: boolean;
  language: Lang;
  guideName: string;
  dailyGoal: number;
  saved: PhraseId[];
  completed: string[];
  activity: Record<string, number>;
  review: PhraseId[];
  reviewSchedule: Partial<Record<PhraseId, ReviewEntry>>;
};

export const initialProgress: LearningProgress = initialAccountProgress;

export function restoreProgress(raw: string): LearningProgress {
  const value = JSON.parse(raw) as Partial<LearningProgress> | null;
  if (!value) return initialProgress;
  const knownPhrases = (ids: unknown): PhraseId[] =>
    Array.isArray(ids)
      ? [
          ...new Set(
            ids.filter(
              (id): id is PhraseId =>
                typeof id === "string" && Object.hasOwn(phrases, id),
            ),
          ),
        ]
      : [];
  const reviewSchedule: LearningProgress["reviewSchedule"] = {};
  for (const [id, entry] of Object.entries(value.reviewSchedule ?? {})) {
    if (!Object.hasOwn(phrases, id)) continue;
    const parsed = reviewEntrySchema.safeParse(entry);
    if (parsed.success) reviewSchedule[id as PhraseId] = parsed.data;
  }
  return {
    onboarded: value.onboarded === true,
    language:
      value.language && Object.hasOwn(languageNames, value.language)
        ? value.language
        : "en",
    guideName:
      typeof value.guideName === "string"
        ? value.guideName.slice(0, 18)
        : "Mitra",
    dailyGoal:
      typeof value.dailyGoal === "number" &&
      Number.isInteger(value.dailyGoal / 5)
        ? Math.min(30, Math.max(5, value.dailyGoal))
        : 5,
    saved: knownPhrases(value.saved),
    completed: Array.isArray(value.completed)
      ? lessons
          .filter((lesson) => value.completed?.includes(lesson.id))
          .map((lesson) => lesson.id)
      : [],
    activity: Object.fromEntries(
      Object.entries(value.activity ?? {}).filter(
        ([day, minutes]) =>
          /^\d{4}-\d{2}-\d{2}$/.test(day) &&
          Number.isFinite(minutes) &&
          minutes > 0,
      ),
    ),
    review: knownPhrases(value.review),
    reviewSchedule,
  };
}

export function dayKey(day = new Date()) {
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}

const reviewIntervals = [1, 3, 7, 14];

function scheduleReview(stage: number, now: Date): ReviewEntry {
  const next = new Date(now);
  next.setDate(next.getDate() + (reviewIntervals[stage] ?? 0));
  return { stage, due: dayKey(next), updatedAt: now.getTime() };
}

export function scheduleLearnedPhrases(
  progress: LearningProgress,
  ids: readonly PhraseId[],
  now = new Date(),
): LearningProgress {
  const reviewSchedule = { ...progress.reviewSchedule };
  for (const id of ids) {
    if (!reviewSchedule[id] && !progress.review.includes(id))
      reviewSchedule[id] = scheduleReview(0, now);
  }
  return { ...progress, reviewSchedule };
}

export function recordPhraseReview(
  progress: LearningProgress,
  id: PhraseId,
  recalled: boolean,
  now = new Date(),
): LearningProgress {
  const previous = progress.reviewSchedule[id];
  const stage = recalled
    ? Math.min((previous?.stage ?? -1) + 1, reviewIntervals.length - 1)
    : -1;
  const next = scheduleReview(stage, now);
  next.updatedAt = Math.max(next.updatedAt, (previous?.updatedAt ?? 0) + 1);
  return {
    ...progress,
    review: recalled
      ? progress.review.filter((phrase) => phrase !== id)
      : [...new Set([...progress.review, id])],
    reviewSchedule: { ...progress.reviewSchedule, [id]: next },
  };
}

export function dueReviewPhrases(
  progress: Pick<LearningProgress, "review" | "reviewSchedule">,
  today = dayKey(),
): PhraseId[] {
  const due = new Map<PhraseId, ReviewEntry>();
  for (const [id, entry] of Object.entries(progress.reviewSchedule)) {
    if (entry && entry.due <= today) due.set(id as PhraseId, entry);
  }
  for (const id of progress.review) {
    if (!progress.reviewSchedule[id])
      due.set(id, { stage: -1, due: "", updatedAt: 0 });
  }
  return [...due.entries()]
    .sort(
      ([, a], [, b]) => a.due.localeCompare(b.due) || a.updatedAt - b.updatedAt,
    )
    .map(([id]) => id);
}

export function streakDays(
  activity: LearningProgress["activity"],
  today = new Date(),
) {
  const day = new Date(today);
  if (!activity[dayKey(day)]) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (activity[dayKey(day)]) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

export function recommendedLesson(
  progress: Pick<LearningProgress, "completed" | "review">,
) {
  for (const level of courseLevels) {
    const next = lessons.find(
      (lesson) =>
        lesson.level === level.id && !progress.completed.includes(lesson.id),
    );
    if (next) return next;
  }

  return (
    lessons.find((lesson) =>
      lesson.turns.some((id) => progress.review.includes(id)),
    ) ?? lessons[0]
  );
}
