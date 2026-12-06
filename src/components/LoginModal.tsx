"use client";

import React, { useState } from "react";
import { X, ShieldCheck, User } from "lucide-react";
import { useApp } from "./AppContext";
import { dataService } from "@/lib/data-service";
import { SquadType } from "@/types";

export function LoginModal() {
  const { showLoginModal, setShowLoginModal, t, isDemo, refreshAll, showToast } =
    useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [squad, setSquad] = useState<SquadType>("main");
  const [playerNumber, setPlayerNumber] = useState("1");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!showLoginModal) return null;

  const handleDemoSwitch = async (userId: string) => {
    await dataService.demoSwitchUser(userId);
    setShowLoginModal(false);
    await refreshAll();
    showToast(t.savedSuccess);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        const res = await dataService.signInWithEmail(email, password);
        if (res.error) {
          setError(res.error);
          return;
        }
      } else {
        const num = squad === "coach" ? null : Number(playerNumber) || null;
        const res = await dataService.registerAccount({
          email,
          password,
          full_name: fullName,
          squad,
          player_number: num,
          phone,
        });
        if (res.error) {
          setError(res.error);
          return;
        }
      }
      setShowLoginModal(false);
      await refreshAll();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-team-greenDark">
            {mode === "login" ? t.signInAccount : t.registerAccount}
          </h2>
          <button
            type="button"
            onClick={() => setShowLoginModal(false)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isDemo && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
            <p className="text-xs font-bold text-amber-900">{t.demoLoginTitle}</p>
            <button
              type="button"
              onClick={() => handleDemoSwitch("stu-1")}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-team-green text-team-greenDark text-sm font-bold hover:bg-green-50 transition"
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.demoLoginStudent}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoSwitch("coach-1")}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-team-admin text-blue-800 text-sm font-bold hover:bg-blue-50 transition"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.demoLoginCoach}</span>
            </button>
          </div>
        )}

        <div className="flex rounded-xl bg-gray-100 p-1 mb-4">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${
              mode === "login" ? "bg-white shadow text-team-greenDark" : "text-gray-600"
            }`}
          >
            {t.signInAccount}
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${
              mode === "register" ? "bg-white shadow text-team-greenDark" : "text-gray-600"
            }`}
          >
            {t.registerAccount}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-team-green"
                  placeholder="例如：陳小明"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {t.squad}
                  </label>
                  <select
                    value={squad}
                    onChange={(e) => setSquad(e.target.value as SquadType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm bg-white"
                  >
                    <option value="main">{t.mainSquad}</option>
                    <option value="reserve">{t.reserveSquad}</option>
                    <option value="coach">{t.coachRole}</option>
                  </select>
                </div>
                {squad !== "coach" && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      {t.playerNumber}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={playerNumber}
                      onChange={(e) => setPlayerNumber(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t.phone}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
                  placeholder="例如：9123 4567"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {t.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-team-green"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {t.password}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-team-green"
              placeholder="••••••"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-team-green text-white font-bold text-sm hover:bg-team-greenDark transition disabled:opacity-50"
          >
            {submitting ? "..." : mode === "login" ? t.signInAccount : t.registerAccount}
          </button>
        </form>
      </div>
    </div>
  );
}
