import React, { lazy, Suspense, useMemo } from "react";
const HostPresentation = lazy(() => import("./HostPresentation"));
const MobilePlayer = lazy(() =>
  import("./components/MobilePlayer").then((module) => ({
    default: module.MobilePlayer,
  })),
);
const OrganizerEditor = lazy(() =>
  import("./components/OrganizerEditor").then((module) => ({
    default: module.OrganizerEditor,
  })),
);

export function App() {
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const room = params.get("room")?.trim().toUpperCase();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#2A0F12] text-[#F4EAD6]">
          <div className="text-[#E3BD78] text-5xl animate-pulse">✦</div>
          <p className="mt-4 font-display text-2xl">Za chwilę zaczynamy…</p>
        </div>
      }
    >
      {room ? (
        <MobilePlayer roomCode={room} />
      ) : params.get("editor") === "1" ? (
        <OrganizerEditor />
      ) : (
        <HostPresentation />
      )}
    </Suspense>
  );
}
export default App;
