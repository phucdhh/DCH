import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import StudyNotebook from "@/components/StudyNotebook";

export default async function NotebookPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.notebook;

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />
      <StudyNotebook
        labels={{
          guideTitle: p.guideTitle,
          guideSteps: p.guideSteps,
          respectTitle: p.respectTitle,
          respectNotes: p.respectNotes,
          notesTitle: p.notesTitle,
          topicLabel: p.topicLabel,
          topicPlaceholder: p.topicPlaceholder,
          placeLabel: p.placeLabel,
          placePlaceholder: p.placePlaceholder,
          observationLabel: p.observationLabel,
          observationPlaceholder: p.observationPlaceholder,
          questionLabel: p.questionLabel,
          questionPlaceholder: p.questionPlaceholder,
          vocabularyLabel: p.vocabularyLabel,
          vocabularyPlaceholder: p.vocabularyPlaceholder,
          saveLabel: p.saveLabel,
          clearLabel: p.clearLabel,
          savedMessage: p.savedMessage,
          clearedMessage: p.clearedMessage,
          storageError: p.storageError,
          privacyNote: p.privacyNote,
          exploreLink: p.exploreLink,
          lessonLink: p.lessonLink,
          experienceLink: p.experienceLink,
        }}
        links={{
          explore: `/${locale}/explore`,
          language: `/${locale}/language`,
          experience: `/${locale}/experience`,
        }}
      />
    </>
  );
}
