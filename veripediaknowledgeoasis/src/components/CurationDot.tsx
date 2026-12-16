import type { CurationStatus } from "@/lib/curation";

export function CurationDot({ status }: { status: CurationStatus }) {
  const curated = status === "curated";
  return (
    <div className="inline-flex items-center gap-1.5">
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${curated ? "bg-green-500" : "bg-blue-500"}`}
      />
      <span className={`font-medium text-[11.5px] ${curated ? "text-green-700" : "text-blue-700"}`}>
        {curated ? "Curated · verified" : "Uncurated · pending expert review"}
      </span>
    </div>
  );
}
