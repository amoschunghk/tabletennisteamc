"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Clock, FileText, LogIn, XCircle } from "lucide-react";
import { useApp } from "./AppContext";
import { getLeaveStatusLabel, getStatusLabel } from "@/lib/i18n";
import { AttendanceStatus, LeaveStatus } from "@/types";

const STATUS_BADGE: Record<AttendanceStatus, string> = {
  present: "bg-green-100 text-green-800 border-green-300",
  late: "bg-amber-100 text-amber-800 border-amber-300",
  leave: "bg-blue-100 text-blue-800 border-blue-300",
  absent: "bg-red-100 text-red-800 border-red-300",
};

const LEAVE_BADGE: Record<LeaveStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export function RecordsTab() {
  const { lang, t, user, sessions, attendance, leaves, lates, setShowLoginModal } =
    useApp();

  const myAttendance = useMemo(() => {
    if (!user) return [];
    return attendance
      .filter((a) => a.student_id === user.id)
      .map((a) => ({
        ...a,
        session: sessions.find((s) => s.id === a.session_id),
      }))
      .sort((a, b) =>
        (b.session?.session_date ?? "").localeCompare(a.session?.session_date ?? "")
      );
  }, [attendance, sessions, user]);

  const myLeaves = useMemo(
    () => (user ? leaves.filter((l) => l.student_id === user.id) : []),
    [leaves, user]
  );

  const myLates = useMemo(
    () => (user ? lates.filter((l) => l.student_id === user.id) : []),
    [lates, user]
  );

  const stats = useMemo(() => {
    const counts = { present: 0, late: 0, leave: 0, absent: 0 };
    myAttendance.forEach((a) => {
      counts[a.status]++;
    });
    const total = myAttendance.length;
    const rate =
      total > 0 ? Math.round(((counts.present + counts.late) / total) * 100) : 0;
    return { ...counts, total, rate };
  }, [myAttendance]);

  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center space-y-3">
        <p className="text-sm text-gray-700 font-medium">{t.pleaseLoginFirst}</p>
        <button
          type="button"
          onClick={() => setShowLoginModal(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-team-green text-white font-bold text-sm"
        >
          <LogIn className="w-4 h-4" />
          <span>{t.loginBtn}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Stats Summary */}
      <section className="bg-white rounded-2xl border-2 border-team-admin/40 p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">{t.myStats}</h2>
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-extrabold">
            {t.attendanceRate}: {stats.rate}%
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="p-3 rounded-xl bg-green-50 border border-green-200">
            <div className="text-xl font-extrabold text-green-700">{stats.present}</div>
            <div className="text-xs font-bold text-green-800">{t.present}</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <div className="text-xl font-extrabold text-amber-700">{stats.late}</div>
            <div className="text-xs font-bold text-amber-800">{t.late}</div>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <div className="text-xl font-extrabold text-blue-700">{stats.leave}</div>
            <div className="text-xs font-bold text-blue-800">{t.leave}</div>
          </div>
          <div className="p-3 rounded-xl bg-red-50 border border-red-200">
            <div className="text-xl font-extrabold text-red-700">{stats.absent}</div>
            <div className="text-xs font-bold text-red-800">{t.absent}</div>
          </div>
        </div>
      </section>

      {/* Attendance History */}
      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm">
        <h3 className="font-bold text-base text-gray-900 mb-3 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-team-green" />
          <span>{t.attendanceHistory}</span>
        </h3>
        {myAttendance.length === 0 ? (
          <p className="text-sm text-gray-500">{t.noRecordsYet}</p>
        ) : (
          <div className="space-y-2">
            {myAttendance.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200"
              >
                <div>
                  <div className="font-bold text-sm text-gray-900">
                    {rec.session?.title ?? rec.session_id}
                  </div>
                  <div className="text-xs text-gray-500">
                    {rec.session?.session_date} · {rec.session?.venue}
                  </div>
                  {rec.reason && (
                    <div className="text-xs text-gray-600 mt-0.5">{rec.reason}</div>
                  )}
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    STATUS_BADGE[rec.status]
                  }`}
                >
                  {getStatusLabel(rec.status, lang)}
                  {rec.eta_time ? ` (${rec.eta_time})` : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Leave History */}
      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm">
        <h3 className="font-bold text-base text-gray-900 mb-3 flex items-center gap-2">
          <FileText className="w-5 h-5 text-team-leave" />
          <span>{t.leaveHistory}</span>
        </h3>
        {myLeaves.length === 0 ? (
          <p className="text-sm text-gray-500">{t.noRecordsYet}</p>
        ) : (
          <div className="space-y-2">
            {myLeaves.map((lv) => (
              <div
                key={lv.id}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200"
              >
                <div>
                  <div className="font-bold text-sm text-gray-900">{lv.leave_date}</div>
                  <div className="text-xs text-gray-600">{lv.reason}</div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    LEAVE_BADGE[lv.status]
                  }`}
                >
                  {getLeaveStatusLabel(lv.status, lang)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Late Notices */}
      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm">
        <h3 className="font-bold text-base text-gray-900 mb-3 flex items-center gap-2">
          <Clock className="w-5 h-5 text-team-notice" />
          <span>{t.lateHistory}</span>
        </h3>
        {myLates.length === 0 ? (
          <p className="text-sm text-gray-500">{t.noRecordsYet}</p>
        ) : (
          <div className="space-y-2">
            {myLates.map((lt) => (
              <div
                key={lt.id}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200"
              >
                <div>
                  <div className="font-bold text-sm text-gray-900">
                    {lt.late_date} · ETA {lt.eta_time}
                  </div>
                  {lt.reason && <div className="text-xs text-gray-600">{lt.reason}</div>}
                </div>
                <XCircle className="w-4 h-4 text-amber-500 hidden" />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
