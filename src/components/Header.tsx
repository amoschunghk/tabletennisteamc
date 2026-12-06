"use client";

import React from "react";
import { LogIn, LogOut, ShieldCheck, User } from "lucide-react";
import { useApp } from "./AppContext";
import { dataService } from "@/lib/data-service";

export function Header() {
  const { lang, setLang, t, isDemo, user, setShowLoginModal, refreshAll, setActiveTab } =
    useApp();

  const handleLogout = async () => {
    await dataService.signOut();
    setActiveTab("home");
    await refreshAll();
  };

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {isDemo && (
        <div className="bg-amber-100 border-b border-amber-300 text-amber-900 text-xs px-3 py-1.5 text-center font-medium">
          {t.demoBanner}
        </div>
      )}
      <div className="bg-team-cream border-b-[3px] border-team-green px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl sm:text-3xl select-none" aria-hidden="true">
              🏓
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-team-greenDark truncate">
                {t.appTitle}
              </h1>
              <p className="text-xs text-team-green font-medium truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex rounded-lg border border-team-green overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setLang("zh")}
                className={`px-2.5 py-1 text-xs font-bold transition ${
                  lang === "zh"
                    ? "bg-team-green text-white"
                    : "text-team-greenDark hover:bg-green-50"
                }`}
              >
                中文
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2.5 py-1 text-xs font-bold transition ${
                  lang === "en"
                    ? "bg-team-green text-white"
                    : "text-team-greenDark hover:bg-green-50"
                }`}
              >
                EN
              </button>
            </div>

            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center gap-1.5 bg-white border border-team-green rounded-lg px-2.5 py-1.5 text-xs font-semibold text-team-greenDark hover:bg-green-50"
                >
                  {user.role === "coach" ? (
                    <ShieldCheck className="w-4 h-4 text-team-admin" />
                  ) : (
                    <User className="w-4 h-4 text-team-green" />
                  )}
                  <span className="max-w-[90px] truncate">{user.full_name}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t.logoutBtn}
                  className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-1.5 bg-team-green text-white rounded-lg px-3 py-1.5 text-xs font-bold hover:bg-team-greenDark transition"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.loginBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
