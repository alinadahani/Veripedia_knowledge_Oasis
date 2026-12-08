"use client";

import { useEffect } from "react";

// A server-side redirect() isn't available in a static export, so /oasis/
// forwards to /browse/ in the browser, with a plain link as a fallback.
// (public/.htaccess also issues a 301 for this path on Apache/LiteSpeed hosts.)
export default function OasisIndexPage() {
  useEffect(() => {
    window.location.replace("/browse/");
  }, []);

  return (
    <main className="p-8">
      <p>
        Redirecting to{" "}
        <a href="/browse/" className="underline">
          Browse all questions
        </a>
        …
      </p>
    </main>
  );
}
