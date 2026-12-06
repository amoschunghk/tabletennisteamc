"use client";

import React, { useState } from "react";
import { Check, Copy, LogIn, MessageCircle, Save } from "lucide-react";
import { useApp } from "./AppContext";
import { dataService } from "@/lib/data-service";

export function LeaveLateTab() {
  const { t, user, sessions, setShowLoginModal, refreshAll, showToast } = useApp();
  const [subTab, setSubTab] = useState<"leave" | "late">("leave");

  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [dateStr, setDateStr] = useState(todayStr);
  const [etaTime, setEtaTime] = useState("18:20");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const handleSessionChange = (id: string) => {
    setSelectedSessionId(id);
    const found = sessions.find((s) => s.id === id);
    if (found) setDateStr(found.session_date);
  };

  const buildWhatsAppText = () => {
    const numTag = user.player_number ? `(${user.player_number}號)` : "";
    if (subTab === "leave") {
      return `🏓【智障人士乒乓球 C隊請假申請】\n隊員姓名：${user.full_name} ${numTag}\n請假日期：${dateStr}\n請假原因：${reason || "未填寫"}`;
    }
    return `⏰【智障人士乒乓球 C隊遲到通知】\n隊員姓名：${user.full_name} ${numTag}\n遲到日期：${dateStr}\n預計到達：${etaTime}\n遲到原因：${reason || "未填寫"}`;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (subTab === "leave") {
        await dataService.createLeaveRequest({
          student_id: user.id,
          session_id: selectedSessionId || null,
          leave_date: dateStr,
          reason: reason.trim(),
        });
      } else {
        await dataService.createLateNotification({
          student_id: user.id,
          session_id: selectedSessionId || null,
          late_date: dateStr,
          eta_time: etaTime,
          reason: reason.trim(),
        });
      }
      await refreshAll();
      showToast(t.savedSuccess);
      setReason("");
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(buildWhatsAppText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(buildWhatsAppText())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-4">
      <div className="flex rounded-2xl bg-white p-1.5 border border-gray-200 shadow-sm">
        <button
          type="button"
          onClick={() => setSubTab("leave")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition ${
            subTab === "leave"
              ? "bg-team-leave text-white shadow"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          {t.applyLeaveTitle}
        </button>
        <button
          type="button"
          onClick={() => setSubTab("late")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition ${
            subTab === "late"
              ? "bg-team-notice text-white shadow"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          {t.applyLateTitle}
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-4"
      >
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">
            {t.selectSession}
          </label>
          <select
            value={selectedSessionId}
            onChange={(e) => handleSessionChange(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm bg-white"
          >
            <option value="">-- {t.selectSession} --</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.session_date} · {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {subTab === "leave" ? t.leaveDate : t.lateDate}
            </label>
            <input
              type="date"
              required
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
            />
          </div>

          {subTab === "late" && (
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.etaTime}
              </label>
              <input
                type="time"
                required
                value={etaTime}
                onChange={(e) => setEtaTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">
            {subTab === "leave" ? t.leaveReason : t.lateReasonOptional}
          </label>
          <textarea
            rows={3}
            required={subTab === "leave"}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              subTab === "leave" ? t.leaveReasonPlaceholder : t.lateReasonPlaceholder
            }
            className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 rounded-xl bg-team-green hover:bg-team-greenDark text-white font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{t.submitAndSave}</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={handleCopy}
            className="py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-50"
          >
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? t.copied : t.copyMessage}</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="py-2.5 rounded-xl bg-team-whatsapp text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.sendWhatsApp}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
