"use client";

import React from "react";
import { CalendarCheck, ClipboardList, Clock, Phone, ShieldCheck } from "lucide-react";
import { ActiveTab, useApp } from "./AppContext";

export function BottomNav() {
  const { activeTab, setActiveTab, user, t } = useApp();

  const items: { id: ActiveTab; label: string; icon: React.ReactNode; activeColor: string }[] = [
    {
      id: "home",
      label: t.navHome,
      icon: <CalendarCheck className="w-5 h-5" />,
      activeColor: "bg-team-attend text-gray-900",
    },
    {
      id: "records",
      label: t.navRecords,
      icon: <ClipboardList className="w-5 h-5" />,
      activeColor: "bg-team-admin text-white",
    },
    {
      id: "leave",
      label: t.navLeaveLate,
      icon: <Clock className="w-5 h-5" />,
      activeColor: "bg-team-leave text-white",
    },
    ...(user?.role === "coach"
      ? [
          {
            id: "coach" as ActiveTab,
            label: t.navCoach,
            icon: <ShieldCheck className="w-5 h-5" />,
            activeColor: "bg-team-teach text-white",
          },
        ]
      : []),
    {
      id: "contact",
      label: t.navContact,
      icon: <Phone className="w-5 h-5" />,
      activeColor: "bg-team-contact text-white",
    },
  ];

  return (
    <>
      {/* Desktop / Tablet Top Bar */}
      <nav className="hidden md:block bg-white border-b border-gray-200 sticky top-[76px] z-30">
        <div className="max-w-4xl mx-auto px-4 flex gap-2 py-2">
          {items.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${
                  isActive
                    ? item.activeColor + " shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-team-green shadow-lg">
        <div className="flex justify-around items-stretch h-[68px]">
          {items.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex-1 flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-bold transition ${
                  isActive ? item.activeColor : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
