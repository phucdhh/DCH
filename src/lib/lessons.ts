import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

// Truy vấn công khai cho bài học song ngữ (nhập từ tu-lieu):
// chỉ status = published; tên/nội dung lấy từ bảng Translation (vi/en).

export type LessonListItem = {
  slug: string;
  name: string;
  minutes: number | null;
  level: string | null;
  coverPath: string | null;
  vocabCount: number;
  kind: string | null;
};

export type LessonVocabWord = {
  termEn: string;
  termVi: string | null;
  pron: string | null;
  pos: string | null;
  defEn: string | null;
  example: string | null;
  exampleVi: string | null;
};

export type LessonQuizItem = {
  id: number;
  q: string;
  qEn: string | null;
  opts: Record<string, string>;
  optsEn: Record<string, string> | null;
  topic: string | null;
  correct: string | null;
  explain: string | null;
  explainEn: string | null;
  qtype: string | null;
  track: string | null;
  passage: string | null;
};

export type LessonGalleryItem = { url: string; thumb?: string; sphere?: boolean };

type LessonCover = { path: string; credit: string; license: string };

function relatedEntityKey(
  lesson: { relatedEntityType: string | null; relatedEntityId: number | null },
): string | null {
  if (!lesson.relatedEntityType || lesson.relatedEntityId === null) return null;
  return `${lesson.relatedEntityType}:${lesson.relatedEntityId}`;
}

async function relatedLessonCovers(
  lessons: Array<{ relatedEntityType: string | null; relatedEntityId: number | null }>,
): Promise<Map<string, LessonCover>> {
  const placeIds = [
    ...new Set(
      lessons.flatMap((lesson) =>
        lesson.relatedEntityType === "place" && lesson.relatedEntityId !== null
          ? [lesson.relatedEntityId]
          : [],
      ),
    ),
  ];
  const artifactIds = [
    ...new Set(
      lessons.flatMap((lesson) =>
        lesson.relatedEntityType === "artifact" && lesson.relatedEntityId !== null
          ? [lesson.relatedEntityId]
          : [],
      ),
    ),
  ];
  const [places, artifacts] = await Promise.all([
    placeIds.length
      ? prisma.place.findMany({
          where: { id: { in: placeIds } },
          select: { id: true, coverMedia: { select: { path: true, credit: true, license: true } } },
        })
      : [],
    artifactIds.length
      ? prisma.artifact.findMany({
          where: { id: { in: artifactIds } },
          select: { id: true, coverMedia: { select: { path: true, credit: true, license: true } } },
        })
      : [],
  ]);
  const covers = new Map<string, LessonCover>();
  for (const place of places) {
    if (place.coverMedia) covers.set(`place:${place.id}`, place.coverMedia);
  }
  for (const artifact of artifacts) {
    if (artifact.coverMedia) covers.set(`artifact:${artifact.id}`, artifact.coverMedia);
  }
  return covers;
}

// Ngân hàng câu hỏi cho trò chơi trên trang Trải nghiệm: gộp quiz của các
// bài học đã xuất bản; nếu chưa đủ, sinh thêm MCQ từ VocabItem đã xuất bản
// ( đáp án đúng + 3 đáp án nhiễu lấy từ các từ khác — chấm điểm client-side).
export async function listGameQuestions(
  locale: Locale,
  limit: number,
): Promise<LessonQuizItem[]> {
  const questions = await prisma.quizQuestion.findMany({
    where: { status: "published", lesson: { status: "published" } },
    orderBy: { id: "asc" },
    take: limit * 3,
  });
  const out: LessonQuizItem[] = questions.slice(0, limit).map((q) => ({
    id: q.id,
    q: q.q,
    qEn: q.qEn,
    opts: (q.opts ?? {}) as Record<string, string>,
    optsEn: (q.optsEn ?? null) as Record<string, string> | null,
    topic: q.topic,
    correct: q.correct,
      explain: q.explain,
      explainEn: q.explainEn,
      qtype: q.qtype,
      track: q.track,
      passage: q.passage,
    }));
  if (out.length >= limit) return out;

  const vocab = await prisma.vocabItem.findMany({
    where: { lesson: { status: "published" } },
    orderBy: { id: "asc" },
    take: 40,
  });
  // vi: hỏi từ tiếng Anh → nghĩa tiếng Việt; en: hỏi từ văn hóa Việt → định nghĩa Anh.
  const pool = vocab
    .map((v) => ({
      id: v.id,
      prompt: locale === "vi" ? v.termEn : v.termVi,
      answer: locale === "vi" ? (v.termVi ?? v.defEn) : v.defEn,
      explain: locale === "vi" ? v.exampleVi : v.example,
    }))
    .filter(
      (v): v is { id: number; prompt: string; answer: string; explain: string | null } =>
        Boolean(v.prompt && v.answer),
    );

  for (const item of pool) {
    if (out.length >= limit) break;
    const distractors = pool
      .filter((o) => o.id !== item.id)
      .slice(0, 3)
      .map((o) => o.answer);
    if (distractors.length < 3) continue;
    const answers = [item.answer, ...distractors];
    // xáo trộn tất định theo id để SSR/client khớp nhau
    const order = answers
      .map((text, i) => ({ text, i, seed: (item.id * 31 + i * 7) % 97 }))
      .sort((a, b) => a.seed - b.seed);
    const keys = ["a", "b", "c", "d"];
    const opts: Record<string, string> = {};
    let correct = "";
    order.forEach((slot, pos) => {
      opts[keys[pos]] = slot.text;
      if (slot.i === 0) correct = keys[pos];
    });
    out.push({
      id: -item.id - 1000, // id âm: câu hỏi sinh tự động, không đụng QuizQuestion
      q:
        locale === "vi"
          ? `Từ “${item.prompt}” trong tiếng Anh có nghĩa là gì?`
          : `What does “${item.prompt}” mean in English?`,
      qEn:
        locale === "vi"
          ? `What does “${item.prompt}” mean?`
          : null,
      opts,
      optsEn: null,
      topic: "vocab",
      correct,
      explain: item.explain,
      explainEn: item.explain,
      qtype: null,
      track: null,
      passage: null,
    });
  }
  return out;
}

export type LessonDetail = {
  slug: string;
  name: string;
  short: string | null;
  info: string | null;
  story: string | null;
  minutes: number | null;
  level: string | null;
  grammarTitle: string | null;
  grammarNote: string | null;
  speakPrompts: string[];
  writePrompt: string | null;
  gallery: LessonGalleryItem[];
  credit: string;
  sources: string;
  sourceUrl: string | null;
  cover: { path: string; credit: string; license: string } | null;
  vocab: LessonVocabWord[];
  quizzes: LessonQuizItem[];
};

function otherLocale(locale: Locale): Locale {
  return locale === "vi" ? "en" : "vi";
}

async function lessonTexts(
  entityIds: number[],
  fields: string[],
  locale: Locale,
): Promise<Map<number, Map<string, string>>> {
  const result = new Map<number, Map<string, string>>();
  if (entityIds.length === 0) return result;
  const rows = await prisma.translation.findMany({
    where: {
      entityType: "lesson",
      entityId: { in: entityIds },
      field: { in: fields },
      locale: { in: [locale, otherLocale(locale)] },
    },
  });
  for (const row of rows) {
    const inner = result.get(row.entityId) ?? new Map<string, string>();
    inner.set(`${row.field}:${row.locale}`, row.value);
    result.set(row.entityId, inner);
  }
  return result;
}

// Ưu tiên ngôn ngữ đang xem, thiếu thì rơi sang ngôn ngữ kia.
function pickText(
  table: Map<number, Map<string, string>>,
  id: number,
  field: string,
  locale: Locale,
): string | null {
  const inner = table.get(id);
  return inner?.get(`${field}:${locale}`) ?? inner?.get(`${field}:${otherLocale(locale)}`) ?? null;
}

export async function listPublishedLessons(
  locale: Locale,
): Promise<LessonListItem[]> {
  const lessons = await prisma.lesson.findMany({
    where: { status: "published" },
    orderBy: { id: "desc" },
    include: {
      coverMedia: { select: { path: true } },
      _count: { select: { vocab: true } },
    },
  });
  const relatedCovers = await relatedLessonCovers(
    lessons.filter((lesson) => !lesson.coverMedia),
  );
  const texts = await lessonTexts(
    lessons.map((l) => l.id),
    ["name"],
    locale,
  );
  return lessons.map((l) => ({
    slug: l.slug,
    name: pickText(texts, l.id, "name", locale) ?? l.slug,
    minutes: l.minutes,
    level: l.level,
    coverPath:
      l.coverMedia?.path ??
      relatedCovers.get(relatedEntityKey(l) ?? "")?.path ??
      null,
    vocabCount: l._count.vocab,
    kind: l.relatedEntityType,
  }));
}

export async function getPublishedLesson(
  locale: Locale,
  slug: string,
): Promise<LessonDetail | null> {
  const lesson = await prisma.lesson.findFirst({
    where: { slug, status: "published" },
    include: {
      coverMedia: { select: { path: true, credit: true, license: true } },
      vocab: { orderBy: { id: "asc" } },
      quizzes: {
        where: { status: "published" },
        orderBy: { id: "asc" },
      },
    },
  });
  if (!lesson) return null;
  const relatedCovers = lesson.coverMedia
    ? new Map<string, LessonCover>()
    : await relatedLessonCovers([lesson]);
  const cover =
    lesson.coverMedia ??
    relatedCovers.get(relatedEntityKey(lesson) ?? "") ??
    null;
  const texts = await lessonTexts(
    [lesson.id],
    ["name", "short", "info", "story"],
    locale,
  );
  const gallery = Array.isArray(lesson.gallery)
    ? (lesson.gallery as LessonGalleryItem[])
    : [];
  return {
    slug: lesson.slug,
    name: pickText(texts, lesson.id, "name", locale) ?? lesson.slug,
    short: pickText(texts, lesson.id, "short", locale),
    info: pickText(texts, lesson.id, "info", locale),
    story: pickText(texts, lesson.id, "story", locale),
    minutes: lesson.minutes,
    level: lesson.level,
    grammarTitle: lesson.grammarTitle,
    grammarNote: lesson.grammarNote,
    speakPrompts: Array.isArray(lesson.speakPrompts)
      ? (lesson.speakPrompts as string[])
      : [],
    writePrompt: lesson.writePrompt,
    gallery,
    credit: lesson.credit,
    sources: lesson.sources,
    sourceUrl: lesson.sourceUrl,
    cover: cover
      ? {
          path: cover.path,
          credit: cover.credit,
          license: cover.license,
        }
      : null,
    vocab: lesson.vocab.map((v) => ({
      termEn: v.termEn,
      termVi: v.termVi,
      pron: v.pron,
      pos: v.pos,
      defEn: v.defEn,
      example: v.example,
      exampleVi: v.exampleVi,
    })),
    quizzes: lesson.quizzes.map((q) => ({
      id: q.id,
      q: q.q,
      qEn: q.qEn,
      opts: (q.opts ?? {}) as Record<string, string>,
      optsEn: (q.optsEn ?? null) as Record<string, string> | null,
      topic: q.topic,
      correct: q.correct,
      explain: q.explain,
      explainEn: q.explainEn,
      qtype: q.qtype,
      track: q.track,
      passage: q.passage,
    })),
  };
}