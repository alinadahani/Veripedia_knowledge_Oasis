"use client";

import { useEffect } from "react";
import { BASE_PATH } from "@/basePath";

// A server-side redirect() isn't available in a static export, so /oasis/
// forwards to /browse/ in the browser, with a plain link as a fallback.
// A plain <a>/window.location isn't prefixed by Next.js, so BASE_PATH is added here.
// (public/.htaccess also issues a 301 for this path on Apache/LiteSpeed hosts.)
export default function OasisIndexPage() {
  useEffect(() => {
    window.location.replace(`${BASE_PATH}/browse/`);
  }, []);

  return (
    <main className="p-8">
      <p>
        Redirecting to{" "}
        <a href={`${BASE_PATH}/browse/`} className="underline">
          Browse all questions
        </a>
        …
      </p>
    </main>
  );
}
