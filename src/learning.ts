import { bank, type Section } from "./bank";

export type Attempt = {
  id: string;
  questionId: string;
  correct: boolean | null;
  at: number;
};
export type Dimensions = Record<string, { value?: string | string[] } | string>;
export const sections: Section[] = [
  "vocab",
  "listening",
  "reading",
  "writing",
  "translation",
];
export const labels: Record<Section, string> = {
  vocab: "核心词汇",
  listening: "听力训练",
  reading: "阅读理解",
  writing: "写作练习",
  translation: "汉译英",
};
export const keywords: Record<Section, string> = {
  vocab: "词汇",
  listening: "听力",
  reading: "阅读",
  writing: "写作",
  translation: "翻译",
};
export function value(d: Dimensions, key: string) {
  const field = d[key];
  const raw = typeof field === "string" ? field : field?.value;
  return Array.isArray(raw) ? raw.join("、") : raw || "";
}
export function localDay(time: number) {
  return new Date(time).toDateString();
}
export function accuracy(list: Attempt[]) {
  const scored = list.filter((a) => a.correct !== null);
  return scored.length
    ? Math.round(
        (100 * scored.filter((a) => a.correct).length) / scored.length,
      ) + "%"
    : "—";
}

export function analyze(attempts: Attempt[], profile: Dimensions, now: number) {
  const latest = new Map(attempts.map((a) => [a.questionId, a]));
  const time = (id: string) => latest.get(id)?.at || 0;
  const pool = bank.slice().sort((a, b) => time(a.id) - time(b.id));
  const errors = pool.filter((q) => latest.get(q.id)?.correct === false);
  const weak = value(profile, "weak_points");
  const focus = sections.find((s) => weak.includes(keywords[s]));
  const days = new Set(attempts.map((a) => localDay(a.at)));
  const today = attempts.filter((a) => localDay(a.at) === localDay(now));
  const date = new Date(now);
  if (!days.has(localDay(now))) date.setDate(date.getDate() - 1);
  let streak = 0;
  while (days.has(date.toDateString())) {
    streak++;
    date.setDate(date.getDate() - 1);
  }
  const groups = sections.map((id) => {
    const questions = pool.filter((q) => q.section === id);
    const records = attempts.filter((a) =>
      questions.some((q) => q.id === a.questionId),
    );
    const done = questions.filter((q) => latest.has(q.id)).length;
    const wrong = errors.filter((q) => q.section === id).length;
    return { id, questions, records, done, wrong };
  });
  // Prioritize unresolved errors. For ties use self-assessment and oldest exposure.
  const priority = groups
    .slice()
    .sort(
      (a, b) =>
        b.wrong - a.wrong ||
        Number(b.id === focus) - Number(a.id === focus) ||
        a.done - b.done ||
        time(a.questions[0].id) - time(b.questions[0].id),
    );
  const target = priority[0];
  const name = keywords[target.id];
  const survey = groups
    .slice(0, 3)
    .filter((g) => !g.done)
    .map((g) => g.questions[0]);
  const batch = target.questions
    .slice()
    .sort(
      (a, b) =>
        Number(latest.get(b.id)?.correct === false) -
        Number(latest.get(a.id)?.correct === false),
    );
  // After a correction, check transfer on an unseen item before rotating topics.
  const corrected = attempts[attempts.length - 1];
  const followup =
    corrected?.correct &&
    attempts
      .slice(0, -1)
      .some((a) => a.questionId === corrected.questionId && a.correct === false)
      ? groups.find(
          (g) =>
            g.done < g.questions.length &&
            g.questions.some((q) => q.id === corrected.questionId),
        )
      : undefined;
  let title: string;
  let reason: string;
  let action = "开始练习";
  let picks = batch.slice(0, 3);
  if (errors.length) {
    title = "先巩固" + name + "易错点";
    reason =
      name + "还有 " + target.wrong + " 道错题，先重做，再用同类题检验理解。";
    if (target.wrong >= 3)
      reason =
        name + "有 " + target.wrong + " 道错题待巩固，从最早答错的题开始。";
    action = "开始复习";
  } else if (followup) {
    title = "再试一道" + keywords[followup.id] + "题";
    reason = "刚刚订正了错题。换一道同专项新题，看看能否独立答对。";
    picks = followup.questions.filter((q) => !latest.has(q.id)).slice(0, 1);
  } else if (focus && target.done < target.questions.length) {
    title = "今天重点练" + name;
    reason = "你在备考画像中选择加强" + name + "，已优先安排未练题目。";
    picks = batch.filter((q) => !latest.has(q.id)).slice(0, 3);
  } else if (survey.length) {
    title = survey.length === 3 ? "四级能力初测" : "继续四级初测";
    reason =
      survey.length === 3
        ? "用 3 道题摸底词汇、听力和阅读，定制你的练习顺序。"
        : "还差" +
          survey.map((q) => keywords[q.section]).join("、") +
          "，完成后查看各项表现。";
    picks = survey;
    action = survey.length === 3 ? "开始初测" : "继续初测";
  } else {
    const next = groups
      .slice()
      .sort(
        (a, b) =>
          a.done - b.done || time(a.questions[0].id) - time(b.questions[0].id),
      )[0];
    title =
      next.done === next.questions.length
        ? "回顾" + keywords[next.id] + "要点"
        : "拓展" + keywords[next.id] + "训练";
    reason =
      next.done === next.questions.length
        ? "所有题目都已练过，优先回顾距离上次作答最久的题。"
        : labels[next.id] +
          "还有 " +
          (next.questions.length - next.done) +
          " 道未练，试试新的题型和考点。";
    picks = (
      next.done === next.questions.length
        ? next.questions
        : next.questions.filter((q) => !latest.has(q.id))
    ).slice(0, 3);
  }
  const timeBudget = value(profile, "time_availability");
  if (timeBudget === "20 分钟" && picks.length > 2 && !title.includes("初测")) {
    picks = picks.slice(0, 2);
    if (target.wrong >= 2)
      reason = name + "有 " + target.wrong + " 道错题，先复习最早答错的 2 道。";
  }
  return {
    latest,
    errors,
    today,
    days,
    streak,
    groups,
    title,
    reason,
    action,
    picks,
    focus,
  };
}
