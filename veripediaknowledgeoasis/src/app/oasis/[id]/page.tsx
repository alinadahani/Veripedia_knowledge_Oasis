import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAdjacentQuestions, getAllQuestionIds, getQuestionById } from "@/lib/faq";
import { OasisTopBar } from "@/components/OasisTopBar";
import { ConsoleRail } from "@/components/ConsoleRail";
import { FlowCard } from "@/components/FlowCard";
import { QuestionView } from "@/components/QuestionView";
import { QuestionNav } from "@/components/QuestionNav";
import { ConciergePanel } from "@/components/ConciergePanel";

// Only the 50 pre-built ids exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllQuestionIds().map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = getQuestionById(id);
  if (!result) return { title: "Question not found | Veripedia" };
  return {
    title: `${result.question.question} | Veripedia Knowledge Oasis`,
    description: result.question.quick_answer,
  };
}

export default async function OasisQuestionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = getQuestionById(id);
  if (!result) notFound();
  const { question, stage } = result;
  const { prev, next } = getAdjacentQuestions(id);

  return (
    <div className="animate-oasis-in min-h-screen lg:h-screen w-full flex flex-col bg-oasis-bg text-oasis-ink lg:overflow-hidden">
      <OasisTopBar stagePath={`Stage ${stage.id} · ${stage.name}`} />
      <div className="flex-1 flex lg:min-h-0">
        {/* Rail and concierge only fit beside the article on wide screens. */}
        <div className="hidden lg:flex">
          <ConsoleRail
            questionText={question.question}
            stageName={stage.name}
            sourceCount={question.sources.length}
            keyMetric={stage.key_metric}
          />
        </div>
        <div className="flex-1 min-w-0 lg:overflow-y-auto px-4 sm:px-8 py-6 pb-20">
          <FlowCard />
          <QuestionView question={question} stage={stage} />
          <QuestionNav prev={prev} next={next} />
        </div>
        <div className="hidden lg:flex">
          <ConciergePanel variant="oasis" currentQuestionId={question.id} />
        </div>
      </div>
    </div>
  );
}
