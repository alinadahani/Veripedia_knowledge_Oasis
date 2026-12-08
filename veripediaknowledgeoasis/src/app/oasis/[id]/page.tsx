import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllQuestionIds, getQuestionById } from "@/lib/faq";
import { OasisTopBar } from "@/components/OasisTopBar";
import { ConsoleRail } from "@/components/ConsoleRail";
import { FlowCard } from "@/components/FlowCard";
import { QuestionView } from "@/components/QuestionView";
import { ConciergePanel } from "@/components/ConciergePanel";

// Only the 50 pre-built ids exist; anything else is a 404 (required for static export).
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

  return (
    <div className="h-screen w-full flex flex-col bg-oasis-bg text-oasis-ink overflow-hidden">
      <OasisTopBar stagePath={`Stage ${stage.id} · ${stage.name}`} />
      <div className="flex-1 flex min-h-0">
        <ConsoleRail
          questionText={question.question}
          stageName={stage.name}
          sourceCount={question.sources.length}
          keyMetric={stage.key_metric}
        />
        <div className="flex-1 overflow-y-auto px-8 py-6 pb-20">
          <FlowCard />
          <QuestionView question={question} stage={stage} />
        </div>
        <ConciergePanel variant="oasis" />
      </div>
    </div>
  );
}
