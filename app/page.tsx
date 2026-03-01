"use client";

import { useState, useEffect, useCallback } from "react";
import { HeroSection } from "./components/HeroSection";
import { Dashboard } from "./components/Dashboard";
import { FileHub } from "./components/FileHub";

type Mode = "home" | "inspector" | "files";

function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("home");
  const [endpointId, setEndpointId] = useState<string | null>(null);
  const [spaceId, setSpaceId] = useState<string | null>(null);
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);

    const savedMode = localStorage.getItem("apinspect-active-mode") as Mode | null;

    if (savedMode === "inspector") {
      const stored = localStorage.getItem("apinspect-inspector-endpoint");
      if (stored) {
        setEndpointId(stored);
        setMode("inspector");
      }
    } else if (savedMode === "files") {
      const stored = localStorage.getItem("apinspect-filehub-space");
      if (stored) {
        setSpaceId(stored);
        setMode("files");
      }
    }
  }, []);

  const handleStartInspector = useCallback(() => {
    const existing = localStorage.getItem("apinspect-inspector-endpoint");
    const id = existing || generateId();
    localStorage.setItem("apinspect-inspector-endpoint", id);
    localStorage.setItem("apinspect-active-mode", "inspector");
    setEndpointId(id);
    setMode("inspector");
  }, []);

  const handleNewEndpoint = useCallback(() => {
    const id = generateId();
    localStorage.setItem("apinspect-inspector-endpoint", id);
    setEndpointId(id);
  }, []);

  const handleStartFileHub = useCallback(() => {
    const existing = localStorage.getItem("apinspect-filehub-space");
    const id = existing || generateId();
    localStorage.setItem("apinspect-filehub-space", id);
    localStorage.setItem("apinspect-active-mode", "files");
    setSpaceId(id);
    setMode("files");
  }, []);

  const handleNewSpace = useCallback(() => {
    const id = generateId();
    localStorage.setItem("apinspect-filehub-space", id);
    setSpaceId(id);
  }, []);

  const handleBack = useCallback(() => {
    localStorage.removeItem("apinspect-active-mode");
    setMode("home");
  }, []);

  if (mode === "inspector" && endpointId) {
    return (
      <Dashboard
        endpointId={endpointId}
        baseUrl={baseUrl}
        onNewEndpoint={handleNewEndpoint}
        onBack={handleBack}
      />
    );
  }

  if (mode === "files" && spaceId) {
    return (
      <FileHub
        spaceId={spaceId}
        baseUrl={baseUrl}
        onBack={handleBack}
        onNewSpace={handleNewSpace}
      />
    );
  }

  return (
    <main className="bg-bg-primary min-h-screen dot-grid">
      <HeroSection
        onStartFileHub={handleStartFileHub}
        onStartInspector={handleStartInspector}
      />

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
