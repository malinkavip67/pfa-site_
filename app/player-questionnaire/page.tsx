import type { Metadata } from "next";
import PlayerQuestionnaireForm from "@/components/forms/PlayerQuestionnaireForm";
import type { PlayerQuestionnaireRecord } from "@/types/player-questionnaire";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Анкета футболиста",
  description: "Заполните анкету футболиста для рассмотрения командой Premier Football Agency.",
  robots: { index: true, follow: true },
};

const EMPTY_QUESTIONNAIRE: Omit<PlayerQuestionnaireRecord, "id" | "token" | "linkedPlayerId"> = {
  createdAt: "",
  updatedAt: "",
  submittedAt: null,
  confirmedAt: null,
  status: "INVITED",
  fullName: null,
  birthDate: null,
  citizenship: null,
  height: null,
  weight: null,
  preferredFoot: null,
  positions: [],
  clubs: null,
  videoLinks: [],
  transfermarktUrl: null,
  achievements: null,
  individualFeatures: null,
  contact: null,
  consent: false,
  photoMimeType: null,
  photoFileName: null,
  photoSize: null,
  linkedPlayerName: null,
  hasPhoto: false,
};

export default function PublicPlayerQuestionnairePage() {
  return (
    <div className="min-h-screen bg-[#050b14] px-4 py-8 text-white md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl pt-16 md:pt-14">
        <p className="text-[11px] font-extrabold text-[#39d873]">PFA · Premier Football Agency</p>
        <h1 className="mt-2 max-w-3xl text-2xl font-extrabold tracking-[-.03em] md:text-4xl">Анкета футболиста</h1>
        <p className="mt-3 max-w-2xl text-xs leading-5 text-slate-300 md:text-sm">
          Заполните данные о себе и приложите игровые материалы. Анкета сразу поступит в CRM PFA и будет проверена сотрудником агентства.
        </p>
      </div>
      <div className="mt-6"><PlayerQuestionnaireForm initial={EMPTY_QUESTIONNAIRE} /></div>
    </div>
  );
}
