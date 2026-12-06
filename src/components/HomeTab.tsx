"use client";

import React, { useMemo, useState } from "react";
import {
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  LogIn,
  MapPin,
  Pin,
  Users,
} from "lucide-react";
import { useApp } from "./AppContext";
import { dataService } from "@/lib/data-service";

export function HomeTab() {
  const {
    lang,
    t,
    user,
    sessions,
    announcements,
    attendance,
    setActiveTab,
    setShowLoginModal,
    refreshAll,
    showToast,
  } = useApp();

  const [isLate, setIsLate] = useState(false);
  const [etaTime, setEtaTime] = useState("18:15");
  const [lateReason, setLateReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const upcomingSession = useMemo(() => {
    const future = [...sessions]
      .filter((s) => s.session_date >= todayStr)
      .sort((a, b) => a.session_date.localeCompare(b.session_date));
    return future[0] ?? sessions[0] ?? null;
  }, [sessions, todayStr]);

  const existingSignIn = useMemo(() => {
    if (!user || !upcomingSession) return null;
    return (
      attendance.find(
        (a) => a.session_id === upcomingSession.id && a.student_id === user.id
      ) ?? null
    );
  }, [attendance, upcomingSession, user]);

  const handleSignIn = async () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!upcomingSession) return;
    setSubmitting(true);
    try {
      await dataService.upsertAttendance({
        session_id: upcomingSession.id,
        student_id: user.id,
        status: isLate ? "late" : "present",
        eta_time: isLate ? etaTime : null,
        reason: isLate ? lateReason.trim() || null : null,
        recorded_by: user.id,
      });
      await refreshAll();
      showToast(t.savedSuccess);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Announcements */}
      <section className="bg-white rounded-2xl border-2 border-team-notice/40 shadow-sm p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-9 h-9 rounded-full bg-team-notice text-white flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-bold text-gray-800">{t.latestAnnouncements}</h2>
        </div>

        {announcements.length === 0 ? (
          <p className="text-sm text-gray-500">{t.noAnnouncements}</p>
        ) : (
          <div className="space-y-2.5">
            {announcements.slice(0, 3).map((ann) => (
              <div
                key={ann.id}
                className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200"
              >
                <div className="flex items-center gap-2 mb-1">
                  {ann.is_pinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-team-notice text-white text-[11px] font-bold">
                      <Pin className="w-3 h-3" />
                      {t.pinned}
                    </span>
                  )}
                  <h3 className="font-bold text-sm text-gray-900">
                    {lang === "zh" ? ann.title_zh : ann.title_en}
                  </h3>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {lang === "zh" ? ann.content_zh : ann.content_en}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Next Training & Quick Sign-in */}
      <section className="bg-white rounded-2xl border-2 border-team-green shadow-sm p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-9 h-9 rounded-full bg-team-attend text-gray-900 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-bold text-team-greenDark">{t.nextTraining}</h2>
        </div>

        {!upcomingSession ? (
          <p className="text-sm text-gray-500">{t.noUpcomingSession}</p>
        ) : (
          <div className="space-y-4">
            <div className="bg-green-50/70 border border-green-200 rounded-xl p-4 space-y-2">
              <div className="font-bold text-base text-team-greenDark">
                {upcomingSession.title}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-team-green shrink-0" />
                  <span>
                    {t.date}: <strong>{upcomingSession.session_date}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-team-green shrink-0" />
                  <span>
                    {t.time}:{" "}
                    <strong>
                      {upcomingSession.start_time} - {upcomingSession.end_time}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-team-green shrink-0" />
                  <span>{upcomingSession.venue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-team-green shrink-0" />
                  <span>
                    {t.coaches}: {upcomingSession.coaches || "-"}
                  </span>
                </div>
              </div>
              {upcomingSession.remarks && (
                <p className="text-xs text-gray-600 pt-1 border-t border-green-200/70">
                  {t.remarks}: {upcomingSession.remarks}
                </p>
              )}
            </div>

            {!user ? (
              <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <p className="text-sm text-gray-700 font-medium">{t.pleaseLoginFirst}</p>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-team-green text-white font-bold text-sm hover:bg-team-greenDark transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.loginBtn}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {existingSignIn && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-green-100 text-team-greenDark font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>
                      {t.alreadySignedIn} ({t[existingSignIn.status]}
                      {existingSignIn.eta_time ? ` · ${existingSignIn.eta_time}` : ""})
                    </span>
                  </div>
                )}

                <label className="flex items-center gap-2.5 cursor-pointer select-none p-2 rounded-lg hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={isLate}
                    onChange={(e) => setIsLate(e.target.checked)}
                    className="w-5 h-5 accent-team-notice rounded"
                  />
                  <span className="text-sm font-bold text-gray-800">{t.lateToggle}</span>
                </label>

                {isLate && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-amber-50 rounded-xl border border-amber-200">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        {t.etaTime}
                      </label>
                      <input
                        type="time"
                        value={etaTime}
                        onChange={(e) => setEtaTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        {t.lateReasonOptional}
                      </label>
                      <input
                        type="text"
                        value={lateReason}
                        onChange={(e) => setLateReason(e.target.value)}
                        placeholder={t.lateReasonPlaceholder}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-team-attend hover:bg-amber-400 text-gray-900 font-extrabold text-base shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{existingSignIn ? `${t.submitSignIn} (更新)` : t.signInNow}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab("leave")}
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white border-2 border-team-leave/50 hover:border-team-leave shadow-sm transition"
        >
          <span className="w-11 h-11 rounded-full bg-team-leave text-white flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </span>
          <span className="font-bold text-sm text-gray-800">{t.quickLeave}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("leave")}
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white border-2 border-team-notice/50 hover:border-team-notice shadow-sm transition"
        >
          <span className="w-11 h-11 rounded-full bg-team-notice text-white flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </span>
          <span className="font-bold text-sm text-gray-800">{t.quickLate}</span>
        </button>
      </div>
    </div>
  );
}
