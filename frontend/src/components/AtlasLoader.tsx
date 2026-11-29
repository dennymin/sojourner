"use client";

import dynamic from "next/dynamic";

// The map only exists in the browser, so skip server rendering.
const Atlas = dynamic(() => import("./Atlas"), { ssr: false, loading: () => <div className="loading" /> });

export default function AtlasLoader() {
  return <Atlas />;
}
