"use client";

import React, { useMemo, useState } from "react";
import {
  Bell,
  CalendarPlus,
  Check,
  ClipboardCheck,
  Download,
  FileCheck,
  MessageCircle,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useApp } from "./AppContext";
import { dataService } from "@/lib/data-service";
import { COACH_PRESETS, VENUES, getLeaveStatusLabel, getStatusLabel } from "@/lib/i18n";
import { AttendanceStatus } from "@/types";

export function CoachTab() {
  const {
    lang,
    t,
    user,
    sessions,
    profiles,
    attendance,
    leaves,
    announcements,
    refreshAll,
    showToast,
  } = useApp();

  const [subTab, setSubTab] = useState<"rollcall" | "session" | "leaves" | "notices">(
    "rollcall"
  );
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    sessions[0]?.id ?? ""
  );

  // New Session form
  const [newTitle, setNewTitle] = useState("C隊常規訓練");
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newStart, setNewStart] = useState("18:00");
  const [newEnd, setNewEnd] = useState("20:00");
  const [newVenue, setNewVenue] = useState(VENUES[0]);
  const [newCoaches, setNewCoaches] = useState(COACH_PRESETS[0]);
  const [newRemarks, setNewRemarks] = useState("");

  // New Announcement form
  const [titleZh, setTitleZh] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [contentZh, setContentZh] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [isPinned, setIsPinned] = useState(false);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === selectedSessionId) ?? sessions[0] ?? null,
    [sessions, selectedSessionId]
  );

  const students = useMemo(
    () => profiles.filter((p) => p.role === "student"),
    [profiles]
  );
  const mainSquad = useMemo(
    () => students.filter((s) => s.squad === "main"),
    [students]
  );
  const reserveSquad = useMemo(
    () => students.filter((s) => s.squad === "reserve"),
    [students]
  );

  if (!user || user.role !== "coach") return null;

  const getStudentStatus = (studentId: string): AttendanceStatus | null => {
    if (!activeSession) return null;
    const rec = attendance.find(
      (a) => a.session_id === activeSession.id && a.student_id === studentId
    );
    return rec?.status ?? null;
  };

  const handleMarkAttendance = async (studentId: string, status: AttendanceStatus) => {
    if (!activeSession) return;
    await dataService.upsertAttendance({
      session_id: activeSession.id,
      student_id: studentId,
      status,
      recorded_by: user.id,
    });
    await refreshAll();
  };

  const handleWhatsAppRollCall = () => {
    if (!activeSession) return;
    const formatList = (list: typeof students) =>
      list
        .map((s) => {
          const st = getStudentStatus(s.id);
          const label = st ? getStatusLabel(st, "zh") : "未點名";
          return `${s.player_number ?? "-"}. ${s.full_name}：${label}`;
        })
        .join("\n");

    const msg = `🏓【智障人士乒乓球 C隊點名報告】
日期：${activeSession.session_date} (${activeSession.start_time}-${activeSession.end_time})
地點：${activeSession.venue}
教練：${activeSession.coaches}

【正選隊員】
${formatList(mainSquad)}

【跟操隊員】
${formatList(reserveSquad)}`;

    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  const handleExportCsv = () => {
    if (!activeSession) return;
    const rows = [
      ["日期", "課堂", "組別", "編號", "姓名", "狀態", "預計到達", "備註/原因"],
      ...students.map((s) => {
        const rec = attendance.find(
          (a) => a.session_id === activeSession.id && a.student_id === s.id
        );
        return [
          activeSession.session_date,
          activeSession.title,
          s.squad === "main" ? "正選" : "跟操",
          String(s.player_number ?? ""),
          s.full_name,
          rec ? getStatusLabel(rec.status, "zh") : "未點名",
          rec?.eta_time ?? "",
          rec?.reason ?? "",
        ];
      }),
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HKSAPID-TTC-${activeSession.session_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await dataService.createSession({
      title: newTitle.trim(),
      session_date: newDate,
      start_time: newStart,
      end_time: newEnd,
      venue: newVenue,
      coaches: newCoaches,
      remarks: newRemarks.trim(),
      created_by: user.id,
    });
    if (created) setSelectedSessionId(created.id);
    await refreshAll();
    showToast(t.savedSuccess);
  };

  const handleWhatsAppReminder = () => {
    const msg = `🏓【智障人士乒乓球 C隊課堂提醒】
課堂：${newTitle}
日期：${newDate}
時間：${newStart} - ${newEnd}
地點：${newVenue}
負責教練：${newCoaches}
${newRemarks ? `備註：${newRemarks}` : ""}
請各隊員登入系統簽到，如需請假或遲到請提前通知教練！`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  const handleReviewLeave = async (leaveId: string, status: "approved" | "rejected") => {
    await dataService.reviewLeaveRequest(leaveId, status, user.id);
    await refreshAll();
    showToast(t.savedSuccess);
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    await dataService.createAnnouncement({
      title_zh: titleZh.trim(),
      title_en: titleEn.trim() || titleZh.trim(),
      content_zh: contentZh.trim(),
      content_en: contentEn.trim() || contentZh.trim(),
      is_pinned: isPinned,
      created_by: user.id,
    });
    setTitleZh("");
    setTitleEn("");
    setContentZh("");
    setContentEn("");
    setIsPinned(false);
    await refreshAll();
    showToast(t.savedSuccess);
  };

  const renderSquadRollCall = (title: string, list: typeof students) => (
    <div className="space-y-2">
      <h4 className="font-bold text-sm text-team-greenDark px-1">{title}</h4>
      {list.length === 0 ? (
        <p className="text-xs text-gray-500 px-1">{t.noRecordsYet}</p>
      ) : (
        <div className="space-y-2">
          {list.map((stu) => {
            const current = getStudentStatus(stu.id);
            const statuses: { key: AttendanceStatus; label: string; active: string }[] = [
              { key: "present", label: t.present, active: "bg-green-600 text-white" },
              { key: "late", label: t.late, active: "bg-amber-500 text-white" },
              { key: "leave", label: t.leave, active: "bg-blue-600 text-white" },
              { key: "absent", label: t.absent, active: "bg-red-600 text-white" },
            ];
            return (
              <div
                key={stu.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200"
              >
                <div className="font-bold text-sm text-gray-900">
                  <span className="inline-block w-7 text-team-green">
                    #{stu.player_number ?? "-"}
                  </span>
                  {stu.full_name}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {statuses.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => handleMarkAttendance(stu.id, st.key)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                        current === st.key
                          ? st.active + " border-transparent shadow-sm"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm">
        {[
          { id: "rollcall", label: t.coachRollCall, icon: <ClipboardCheck className="w-4 h-4" /> },
          { id: "session", label: t.coachReminder, icon: <CalendarPlus className="w-4 h-4" /> },
          { id: "leaves", label: t.coachLeaves, icon: <FileCheck className="w-4 h-4" /> },
          { id: "notices", label: t.coachNotices, icon: <Bell className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-1 rounded-xl text-[11px] sm:text-xs font-bold transition ${
              subTab === tab.id
                ? "bg-team-teach text-white shadow"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            {tab.icon}
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. Roll Call */}
      {subTab === "rollcall" && (
        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <select
              value={activeSession?.id ?? ""}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-gray-300 text-sm font-bold bg-white"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.session_date} · {s.title}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                <Download className="w-4 h-4" />
                <span>{t.exportCsv}</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppRollCall}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-team-whatsapp text-white text-xs font-bold hover:opacity-90"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.generateWhatsAppReport}</span>
              </button>
            </div>
          </div>

          {renderSquadRollCall(t.mainSquad, mainSquad)}
          {renderSquadRollCall(t.reserveSquad, reserveSquad)}
        </section>
      )}

      {/* 2. Create Session & Reminder */}
      {subTab === "session" && (
        <form
          onSubmit={handleCreateSession}
          className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-3"
        >
          <h3 className="font-bold text-base text-gray-900">{t.createNewSession}</h3>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {t.sessionTitle}
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.date}
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.startTime}
              </label>
              <input
                type="time"
                required
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.endTime}
              </label>
              <input
                type="time"
                required
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.venue}
              </label>
              <select
                value={newVenue}
                onChange={(e) => setNewVenue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm bg-white"
              >
                {VENUES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.coaches}
              </label>
              <select
                value={newCoaches}
                onChange={(e) => setNewCoaches(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm bg-white"
              >
                {COACH_PRESETS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {t.remarks}
            </label>
            <textarea
              rows={2}
              value={newRemarks}
              onChange={(e) => setNewRemarks(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="submit"
              className="py-3 rounded-xl bg-team-green text-white font-bold text-sm hover:bg-team-greenDark"
            >
              {t.saveSession}
            </button>
            <button
              type="button"
              onClick={handleWhatsAppReminder}
              className="py-3 rounded-xl bg-team-whatsapp text-white font-bold text-sm flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.generateReminder}</span>
            </button>
          </div>
        </form>
      )}

      {/* 3. Leave Approvals */}
      {subTab === "leaves" && (
        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-base text-gray-900">{t.coachLeaves}</h3>
          {leaves.length === 0 ? (
            <p className="text-sm text-gray-500">{t.noRecordsYet}</p>
          ) : (
            <div className="space-y-2.5">
              {leaves.map((lv) => {
                const stu = profiles.find((p) => p.id === lv.student_id);
                return (
                  <div
                    key={lv.id}
                    className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm text-gray-900">
                        {stu ? `#${stu.player_number ?? "-"} ${stu.full_name}` : lv.student_id} ·{" "}
                        {lv.leave_date}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">{lv.reason}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-200 text-gray-800">
                        {getLeaveStatusLabel(lv.status, lang)}
                      </span>
                      {lv.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleReviewLeave(lv.id, "approved")}
                            className="p-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                            title={t.approve}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewLeave(lv.id, "rejected")}
                            className="p-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                            title={t.reject}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 4. Announcements & Roster */}
      {subTab === "notices" && (
        <div className="space-y-4">
          <form
            onSubmit={handlePostAnnouncement}
            className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-3"
          >
            <h3 className="font-bold text-base text-gray-900">{t.postAnnouncement}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={titleZh}
                onChange={(e) => setTitleZh(e.target.value)}
                placeholder={t.titleZh}
                className="px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder={t.titleEn}
                className="px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              value={contentZh}
              onChange={(e) => setContentZh(e.target.value)}
              placeholder={t.contentZh}
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
            />
            <textarea
              rows={2}
              value={contentEn}
              onChange={(e) => setContentEn(e.target.value)}
              placeholder={t.contentEn}
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="w-4 h-4 accent-team-notice"
                />
                <span>{t.pinNotice}</span>
              </label>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-team-notice text-white font-bold text-sm"
              >
                {t.postAnnouncement}
              </button>
            </div>
          </form>

          <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-2.5">
            <h4 className="font-bold text-sm text-gray-800">{t.latestAnnouncements}</h4>
            {announcements.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200"
              >
                <div>
                  <div className="font-bold text-sm text-gray-900">{a.title_zh}</div>
                  <div className="text-xs text-gray-600">{a.content_zh}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await dataService.deleteAnnouncement(a.id);
                    await refreshAll();
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  title={t.delete}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </section>

          <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-2">
            <h4 className="font-bold text-sm text-gray-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-team-green" />
              <span>
                {t.coachRoster} ({students.length})
              </span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {students.map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-center justify-between"
                >
                  <span className="font-bold text-gray-900">
                    #{s.player_number ?? "-"} {s.full_name}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 font-semibold">
                    {s.squad === "main" ? t.mainSquad : t.reserveSquad}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
