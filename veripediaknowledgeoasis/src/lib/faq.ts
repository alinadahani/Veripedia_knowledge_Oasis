import raw from "@data/faq.json";
import { validateFaqData } from "./validateFaq";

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

const data: FaqData = validateFaqData(raw);

export function getStages(): Stage[] {
  return data.stages;
}

export function getAllQuestions(): Question[] {
  return data.stages.flatMap((stage) => stage.questions);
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

export function getTotalQuestionCount(): number {
  return data.stages.reduce((sum, s) => sum + s.questions.length, 0);
}
