"use client";

import { useState, useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18n/config";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import Dashboard from "@/pages/Dashboard";
import MapPage from "@/pages/MapPage";
import DSSPage from "@/pages/DSSPage";
import EvacuationPage from "@/pages/EvacuationPage";
import AmbulancePage from "@/pages/AmbulancePage";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { SimulationPage } from "@/pages/SimulationPage";

export default function Home() {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Respect saved theme; no forced dark by default
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "map":
        return <MapPage />;
      case "simulation":
        return <SimulationPage />;
      case "dss":
        return <DSSPage />;
      case "evacuation":
        return <EvacuationPage />;
      case "ambulance":
        return <AmbulancePage />;
      case "analytics":
        return <AnalyticsPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <I18nextProvider i18n={i18n}>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Topbar />
          <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
            {renderPage()}
          </main>
        </div>
      </div>
    </I18nextProvider>
  );
}