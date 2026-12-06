"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dataService } from "@/lib/data-service";
import { translations } from "@/lib/i18n";
import {
  Announcement,
  AttendanceRecord,
  Language,
  LateNotification,
  LeaveRequest,
  TrainingSession,
  UserProfile,
} from "@/types";

export type ActiveTab = "home" | "records" | "leave" | "coach" | "contact";

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof translations)["zh"] | (typeof translations)["en"];
  isDemo: boolean;
  loading: boolean;
  user: UserProfile | null;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  sessions: TrainingSession[];
  announcements: Announcement[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  lates: LateNotification[];
  profiles: UserProfile[];
  refreshAll: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("zh");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [lates, setLates] = useState<LateNotification[]>([]);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("ttcLangPreference", next);
    }
  };

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await dataService.getCurrentProfile();
      setUser(profile);

      const [sessList, annList] = await Promise.all([
        dataService.listSessions(),
        dataService.listAnnouncements(),
      ]);
      setSessions(sessList);
      setAnnouncements(annList);

      if (profile) {
        const isCoach = profile.role === "coach";
        const [attList, lvList, ltList, profList] = await Promise.all([
          dataService.listAttendance(isCoach ? undefined : profile.id),
          dataService.listLeaveRequests(isCoach ? undefined : profile.id),
          dataService.listLateNotifications(isCoach ? undefined : profile.id),
          isCoach ? dataService.listProfiles() : Promise.resolve([profile]),
        ]);
        setAttendance(attList);
        setLeaves(lvList);
        setLates(ltList);
        setProfiles(profList);
      } else {
        setAttendance([]);
        setLeaves([]);
        setLates([]);
        setProfiles([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLang = localStorage.getItem("ttcLangPreference");
      if (savedLang === "en" || savedLang === "zh") {
        setLangState(savedLang);
      }
    }
    refreshAll();
  }, [refreshAll]);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: translations[lang],
        isDemo: dataService.isDemo(),
        loading,
        user,
        activeTab,
        setActiveTab,
        showLoginModal,
        setShowLoginModal,
        sessions,
        announcements,
        attendance,
        leaves,
        lates,
        profiles,
        refreshAll,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-team-greenDark text-white px-5 py-3 rounded-full shadow-lg text-sm font-semibold animate-bounce">
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
