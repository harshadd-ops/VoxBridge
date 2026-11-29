import { useEffect } from "react";
import {
  MemoryRouter,
  Navigate,
  Route,
  Routes,
  useInRouterContext,
  useLocation
} from "react-router-dom";
import { VoxBridgeProvider } from "@/context/VoxBridgeContext";
import { VakyamUiProvider } from "@/i18n/vakyamStrings";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/motion/MotionProvider";
import { OverviewPage } from "@/pages/OverviewPage";
import { SceneLabPage } from "@/pages/SceneLabPage";
import { CaregiverPage } from "@/pages/CaregiverPage";
import { SlpStudioPage } from "@/pages/SlpStudioPage";
import { TelemetryPage } from "@/pages/TelemetryPage";
import { ArchitecturePage } from "@/pages/ArchitecturePage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
    } catch {
      // Ignore in test environments without full scroll support
    }
  }, [pathname]);
  return null;
}

function AppShell() {
  return (
    <VakyamUiProvider>
      <VoxBridgeProvider>
        <div className="flex min-h-screen flex-col overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
          <ScrollToTop />
          <Navbar />
          <main id="main-content" className="flex-1">
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/scene-lab" element={<SceneLabPage />} />
              <Route path="/caregiver" element={<CaregiverPage />} />
              <Route path="/slp-studio" element={<SlpStudioPage />} />
              <Route path="/telemetry" element={<TelemetryPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </VoxBridgeProvider>
    </VakyamUiProvider>
  );
}

export function App() {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return <AppShell />;
  }
  return (
    <MotionProvider>
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>
    </MotionProvider>
  );
}

export default App;
