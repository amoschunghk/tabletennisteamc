"use client";

import React from "react";
import { useApp } from "@/components/AppContext";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { HomeTab } from "@/components/HomeTab";
import { RecordsTab } from "@/components/RecordsTab";
import { LeaveLateTab } from "@/components/LeaveLateTab";
import { CoachTab } from "@/components/CoachTab";
import { ContactTab } from "@/components/ContactTab";
import { LoginModal } from "@/components/LoginModal";

export default function Page() {
  const { activeTab, loading } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <BottomNav />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-team-green border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === "home" && <HomeTab />}
            {activeTab === "records" && <RecordsTab />}
            {activeTab === "leave" && <LeaveLateTab />}
            {activeTab === "coach" && <CoachTab />}
            {activeTab === "contact" && <ContactTab />}
          </>
        )}
      </main>

      <LoginModal />
    </div>
  );
}
