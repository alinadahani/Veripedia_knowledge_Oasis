import type { FaqData } from "./faq";

/**
 * Structural check for data/faq.json. Runs when faq.ts loads, i.e. during
 * `next build`, so malformed content fails the build instead of shipping
 * as blank fields or "undefined" on the page.
 */
export function validateFaqData(raw: unknown): FaqData {
  const errors: string[] = [];
  const isObj = (v: unknown): v is Record<string, unknown> =>
    typeof v === "object" && v !== null && !Array.isArray(v);
  const nonEmpty = (v: unknown) => typeof v === "string" && v.trim().length > 0;

  if (!isObj(raw) || !Array.isArray(raw.stages) || raw.stages.length === 0) {
    throw new Error("faq.json: expected a non-empty top-level `stages` array");
  }

  const seenIds = new Set<string>();
  raw.stages.forEach((stage: unknown, si) => {
    const at = `stages[${si}]`;
    if (!isObj(stage)) return void errors.push(`${at}: not an object`);
    if (typeof stage.id !== "number") errors.push(`${at}.id: expected a number`);
    for (const k of ["name", "mindset", "executive_role", "key_metric"]) {
      if (!nonEmpty(stage[k])) errors.push(`${at}.${k}: missing or empty`);
    }
    if (!Array.isArray(stage.questions) || stage.questions.length === 0) {
      return void errors.push(`${at}.questions: expected a non-empty array`);
    }
    stage.questions.forEach((q: unknown, qi) => {
      const qat = `${at}.questions[${qi}]`;
      if (!isObj(q)) return void errors.push(`${qat}: not an object`);
      for (const k of ["id", "question", "quick_answer", "indepth_answer"]) {
        if (!nonEmpty(q[k])) errors.push(`${qat}.${k}: missing or empty`);
      }
      if (typeof q.id === "string") {
        if (seenIds.has(q.id)) errors.push(`${qat}.id: duplicate id "${q.id}"`);
        seenIds.add(q.id);
      }
      if (!isObj(q.pros_cons)) {
        errors.push(`${qat}.pros_cons: not an object`);
      } else {
        for (const k of ["pros", "cons"] as const) {
          const list = q.pros_cons[k];
          if (!Array.isArray(list) || list.length === 0) {
            errors.push(`${qat}.pros_cons.${k}: expected a non-empty array`);
          } else {
            list.forEach((item: unknown, ii) => {
              if (!nonEmpty(item)) {
                errors.push(`${qat}.pros_cons.${k}[${ii}]: missing or empty`);
              }
            });
          }
        }
      }
      if (!Array.isArray(q.sources) || q.sources.length === 0) {
        return void errors.push(`${qat}.sources: expected at least one source`);
      }
      q.sources.forEach((s: unknown, xi) => {
        const sat = `${qat}.sources[${xi}]`;
        if (!isObj(s)) return void errors.push(`${sat}: not an object`);
        for (const k of ["title", "publisher", "date", "url"]) {
          if (!nonEmpty(s[k])) errors.push(`${sat}.${k}: missing or empty`);
        }
        if (typeof s.url === "string" && !/^https:\/\/[^\s]+$/.test(s.url)) {
          errors.push(`${sat}.url: must be an https:// URL (got "${s.url}")`);
        }
      });
    });
  });

  if (errors.length) {
    throw new Error(`faq.json failed validation:\n  - ${errors.join("\n  - ")}`);
  }
  return raw as unknown as FaqData;
}
