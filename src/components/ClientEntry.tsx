"use client";

import dynamic from "next/dynamic";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

// The 3D app touches window and WebGL, so it renders only in the browser.
// The loading screen is shown straight away while its code arrives.
const SolarSystemApp = dynamic(() => import("@/components/SolarSystemApp"), {
  ssr: false,
  loading: () => <LoadingScreen progress={0} />,
});

export default function ClientEntry() {
  return <SolarSystemApp />;
}
