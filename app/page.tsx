"use client";

import { useState, useEffect, useCallback } from "react";
import { HeroSection } from "./components/HeroSection";
import { Dashboard } from "./components/Dashboard";

function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export default function Home() {
  const [endpointId, setEndpointId] = useState<string | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);

    const stored = localStorage.getItem("gridbase-inspector-endpoint");
    const showDash = localStorage.getItem("gridbase-inspector-active");
    if (stored && showDash === "true") {
      setEndpointId(stored);
      setShowDashboard(true);
    }
  }, []);

  const handleStart = useCallback(() => {
    const existing = localStorage.getItem("gridbase-inspector-endpoint");
    const id = existing || generateId();
    localStorage.setItem("gridbase-inspector-endpoint", id);
    localStorage.setItem("gridbase-inspector-active", "true");
    setEndpointId(id);
    setShowDashboard(true);
  }, []);

  const handleNewEndpoint = useCallback(() => {
    const id = generateId();
    localStorage.setItem("gridbase-inspector-endpoint", id);
    setEndpointId(id);
  }, []);

  const handleBack = useCallback(() => {
    localStorage.removeItem("gridbase-inspector-active");
    setShowDashboard(false);
  }, []);

  if (showDashboard && endpointId) {
    return (
      <Dashboard
        endpointId={endpointId}
        baseUrl={baseUrl}
        onNewEndpoint={handleNewEndpoint}
        onBack={handleBack}
      />
    );
  }

  return (
    <main className="bg-bg-primary min-h-screen dot-grid">
      <HeroSection onStart={handleStart} />

      <footer className="border-t border-white/[0.04] py-8 text-center">
        <p className="text-text-muted text-xs">
          Built by{" "}
          <a
            href="https://thegridbase.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-cyan hover:underline"
          >
            TheGridBase
          </a>
        </p>
      </footer>
    </main>
  );
}
