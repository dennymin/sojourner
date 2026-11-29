"use client";

import dynamic from "next/dynamic";

// The map and saved state only exist in the browser, so skip server rendering.
const Atlas = dynamic(() => import("./Atlas"), { ssr: false, loading: () => <p className="loading">Loading the map…</p> });

export default function AtlasLoader() {
  return <Atlas />;
}
