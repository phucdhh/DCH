"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type NotebookDraft = {
  topic: string;
  place: string;
  observation: string;
  question: string;
  vocabulary: string;
};

type NotebookLabels = {
  guideTitle: string;
  guideSteps: string[];
  respectTitle: string;
  respectNotes: string[];
  notesTitle: string;
  topicLabel: string;
  topicPlaceholder: string;
  placeLabel: string;
  placePlaceholder: string;
  observationLabel: string;
  observationPlaceholder: string;
  questionLabel: string;
  questionPlaceholder: string;
  vocabularyLabel: string;
  vocabularyPlaceholder: string;
  saveLabel: string;
  clearLabel: string;
  savedMessage: string;
  clearedMessage: string;
  storageError: string;
  privacyNote: string;
  exploreLink: string;
  lessonLink: string;
  experienceLink: string;
};

type Status = "saved" | "cleared" | "error" | null;

const STORAGE_KEY = "dch-study-notebook-v1";

const EMPTY_DRAFT: NotebookDraft = {
  topic: "",
  place: "",
  observation: "",
  question: "",
  vocabulary: "",
};

function isNotebookDraft(value: unknown): value is NotebookDraft {
  if (typeof value !== "object" || value === null) return false;
  const draft = value as Record<string, unknown>;
  return Object.keys(EMPTY_DRAFT).every((key) => typeof draft[key] === "string");
}

function Field({
  id,
  label,
  placeholder,
  value,
  onChange,
  multiline = false,
}: {
  id: keyof NotebookDraft;
  label: string;
  placeholder: string;
  value: string;
  onChange: (id: keyof NotebookDraft, value: string) => void;
  multiline?: boolean;
}) {
  const className =
    "mt-1.5 w-full rounded-xl border border-sage-200 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15";

  return (
    <label htmlFor={id} className="block text-sm font-semibold text-forest-900">
      {label}
      {multiline ? (
        <textarea
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(id, event.target.value)}
          rows={4}
          className={`${className} resize-y`}
        />
      ) : (
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(id, event.target.value)}
          className={className}
        />
      )}
    </label>
  );
}

export default function StudyNotebook({
  labels,
  links,
}: {
  labels: NotebookLabels;
  links: { explore: string; language: string; experience: string };
}) {
  const [draft, setDraft] = useState<NotebookDraft>(EMPTY_DRAFT);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!isNotebookDraft(parsed)) throw new Error("Invalid notebook data");
        setDraft(parsed);
      }
    } catch {
      setStatus("error");
    }
    setReady(true);
  }, []);

  function updateField(id: keyof NotebookDraft, value: string) {
    setDraft((current) => ({ ...current, [id]: value }));
    setStatus(null);
  }

  function save() {
    try {
      if (Object.values(draft).every((value) => !value.trim())) {
        window.localStorage.removeItem(STORAGE_KEY);
        setStatus("cleared");
        return;
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  function clear() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setDraft(EMPTY_DRAFT);
      setStatus("cleared");
    } catch {
      setStatus("error");
    }
  }

  const statusMessage =
    status === "saved"
      ? labels.savedMessage
      : status === "cleared"
        ? labels.clearedMessage
        : status === "error"
          ? labels.storageError
          : null;

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-sage-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-forest-900">{labels.guideTitle}</h2>
          <ol className="mt-4 space-y-3">
            {labels.guideSteps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed text-stone-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-bold text-forest-800">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-gold-500/30 bg-cream-50 p-5 sm:p-6">
          <h2 className="text-base font-bold text-forest-900">{labels.respectTitle}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-700">
            {labels.respectNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>

        <nav aria-label={labels.guideTitle} className="flex flex-wrap gap-2">
          <Link href={links.explore} className="rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-700">
            {labels.exploreLink} →
          </Link>
          <Link href={links.language} className="rounded-full border border-forest-700 px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-sage-50">
            {labels.lessonLink} →
          </Link>
          <Link href={links.experience} className="rounded-full border border-forest-700 px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-sage-50">
            {labels.experienceLink} →
          </Link>
        </nav>
      </div>

      <section className="rounded-2xl border border-sage-200 bg-sage-50 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-forest-900">{labels.notesTitle}</h2>
        <div className="mt-5 space-y-4">
          <Field
            id="topic"
            label={labels.topicLabel}
            placeholder={labels.topicPlaceholder}
            value={draft.topic}
            onChange={updateField}
          />
          <Field
            id="place"
            label={labels.placeLabel}
            placeholder={labels.placePlaceholder}
            value={draft.place}
            onChange={updateField}
          />
          <Field
            id="observation"
            label={labels.observationLabel}
            placeholder={labels.observationPlaceholder}
            value={draft.observation}
            onChange={updateField}
            multiline
          />
          <Field
            id="question"
            label={labels.questionLabel}
            placeholder={labels.questionPlaceholder}
            value={draft.question}
            onChange={updateField}
            multiline
          />
          <Field
            id="vocabulary"
            label={labels.vocabularyLabel}
            placeholder={labels.vocabularyPlaceholder}
            value={draft.vocabulary}
            onChange={updateField}
            multiline
          />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-stone-500">{labels.privacyNote}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={!ready}
            className="rounded-full bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-700 disabled:opacity-50"
          >
            {labels.saveLabel}
          </button>
          <button
            type="button"
            onClick={clear}
            disabled={!ready}
            className="rounded-full border border-sage-300 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white disabled:opacity-50"
          >
            {labels.clearLabel}
          </button>
          {statusMessage ? (
            <p role="status" className={`text-xs ${status === "error" ? "text-red-700" : "text-forest-700"}`}>
              {statusMessage}
            </p>
          ) : null}
        </div>
      </section>
    </section>
  );
}
