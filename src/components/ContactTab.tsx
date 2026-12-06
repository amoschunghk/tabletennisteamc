"use client";

import React from "react";
import { AlertTriangle, Clock, MapPin, Phone } from "lucide-react";
import { useApp } from "./AppContext";
import { VENUES } from "@/lib/i18n";

export function ContactTab() {
  const { t } = useApp();

  return (
    <div className="space-y-4">
      <section className="bg-white rounded-2xl border-2 border-team-contact/40 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-team-contact text-white flex items-center justify-center">
            <Phone className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-bold text-gray-900">{t.contactTitle}</h2>
        </div>

        <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-2.5 text-sm text-gray-800">
          <div className="font-bold text-base text-purple-900">{t.coachContact}</div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-team-contact" />
            <span>
              {t.officeHours}: <strong>{t.officeHoursVal}</strong>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-team-contact mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold">常用訓練場地：</div>
              <ul className="list-disc list-inside text-gray-700">
                <li>{VENUES[0]}</li>
                <li>{VENUES[1]}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-sm text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{t.emergencyNote}</p>
        </div>
      </section>
    </div>
  );
}
