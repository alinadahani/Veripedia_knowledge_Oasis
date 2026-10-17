import raw from "@data/faq.json";

export interface Source {
  title: string;
  publisher: string;
  date: string;
  url: string;
}

export interface Question {
  id: string;
  question: string;
  quick_answer: string;
  indepth_answer: string;
  sources: Source[];
}

export interface Stage {
  id: number;
  name: string;
  mindset: string;
  executive_role: string;
  key_metric: string;
  questions: Question[];
}

export interface FaqData {
  stages: Stage[];
}

export interface QuestionWithStage extends Question {
  stageId: number;
  stageName: string;
}

const data = raw as FaqData;

export function getStages(): Stage[] {
  return data.stages;
}

export function getStageById(stageId: number): Stage | undefined {
  return data.stages.find((s) => s.id === stageId);
}

export function getAllQuestions(): QuestionWithStage[] {
  return data.stages.flatMap((stage) =>
    stage.questions.map((q) => ({ ...q, stageId: stage.id, stageName: stage.name }))
  );
}

export function getAllQuestionIds(): string[] {
  return getAllQuestions().map((q) => q.id);
}

export function getQuestionById(
  id: string
): { question: Question; stage: Stage } | null {
  for (const stage of data.stages) {
    const question = stage.questions.find((q) => q.id === id);
    if (question) return { question, stage };
  }
  return null;
}

export function searchQuestions(keyword: string): QuestionWithStage[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return getAllQuestions();
  return getAllQuestions().filter((q) =>
    [q.question, q.quick_answer, q.indepth_answer, q.stageName]
      .join(" ")
      .toLowerCase()
      .includes(kw)
  );
}

export function getTotalQuestionCount(): number {
  return data.stages.reduce((sum, s) => sum + s.questions.length, 0);
}
