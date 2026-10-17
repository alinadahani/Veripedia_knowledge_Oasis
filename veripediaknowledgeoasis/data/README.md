# data/faq.json

Source content for the Veripedia Knowledge Oasis: 50 Q&As across 5 executive
discovery stages (10 questions each). Consumed by `src/lib/faq.ts`.

```jsonc
{
  "stages": [
    {
      "id": 1,                          // 1-5, discovery-journey order
      "name": "Intellectual Awareness",  // stage name
      "mindset": "Curiosity + FOMO",
      "executive_role": "Student",
      "key_metric": "AI Literacy Rate",
      "questions": [
        {
          "id": "q1",                    // q1..q50, unique across the file
          "question": "...",
          "quick_answer": "...",         // one sentence
          "indepth_answer": "...",       // 3-4 sentences; may contain inline
                                          // citation markers like [1] or [^3]
                                          // — preserved verbatim, not re-mapped
          "sources": [
            { "title": "...", "publisher": "...", "date": "...", "url": "..." }
          ]
        }
      ]
    }
  ]
}
```

See the original Concitor FAQ-parsing project for how this file was
generated from source content. `src/lib/faq.ts` exposes typed helpers
(`getStages`, `getQuestionById`, `getAllQuestions`, `searchQuestions`, …) —
prefer those over reading this file directly.
