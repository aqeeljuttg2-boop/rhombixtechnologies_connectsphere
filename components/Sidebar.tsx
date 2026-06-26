"use client";

import React from "react";
import { useApp, ViewType } from "../context/AppContext";
import {
  Home,
  Compass,
  MessageSquare,
  Bell,
  Settings,
  User,
  LogOut,
  Sparkles,
  Moon,
  Sun,
  ShieldAlert,
} from "lucide-react";

export default function Sidebar() {
  const {
    currentUser,
    currentView,
    setCurrentView,
    logout,
    notifications,
    messages,
    isDarkMode,
    toggleTheme,
  } = useApp();

  if (!currentUser) return null;

  // Calculate unread counts
  const unreadNotifications = notifications.filter(
    (n) => n.receiverId === currentUser?.id && !n.readStatus
  ).length;
  const unreadMessages = messages.filter(
    (m) => (m.receiverId === "currentUser" || m.receiverId === currentUser?.id) && m.status === "unseen"
  ).length;

  const menuItems = [
    { id: "feed" as ViewType, label: "Home Feed", icon: Home, count: 0 },
    { id: "explore" as ViewType, label: "Explore", icon: Compass, count: 0 },
    {
      id: "messages" as ViewType,
      label: "Messages",
      icon: MessageSquare,
      count: unreadMessages,
    },
    {
      id: "notifications" as ViewType,
      label: "Notifications",
      icon: Bell,
      count: unreadNotifications,
    },
    { id: "settings" as ViewType, label: "Settings", icon: Settings, count: 0 },
    { id: "profile" as ViewType, label: "My Profile", icon: User, count: 0 },
  ];

  return (
    <aside
      id="app-sidebar"
      className="w-64 flex flex-col h-[calc(100vh-5rem)] sticky top-20 border-r border-white/5 bg-white/5 backdrop-blur-xl p-4 justify-between transition-colors duration-200"
    >
      <div className="space-y-6">
        {/* Navigation list */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-blue-600/20 text-white border border-blue-500/30 shadow-lg shadow-blue-500/5 font-semibold"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-blue-400" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </div>
                {item.count > 0 && (
                  <span className="bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* AI Branding badge */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 glass-panel">
          <div className="flex items-center gap-2 text-white font-semibold text-xs mb-1.5">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: "12s" }} />
            <span>ConnectSphere AI v1.0</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Type messages or make posts to interact with our Gemini-powered simulated user network in real-time!
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Theme and Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            id="btn-sidebar-theme"
            onClick={toggleTheme}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium border border-white/5 bg-white/5 text-slate-300 hover:bg-white/10 transition-colors"
          >
            {isDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-400" />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          <button
            id="btn-sidebar-logout"
            onClick={logout}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Current user micro card */}
        <button
          id="btn-sidebar-profile-card"
          onClick={() => setCurrentView("profile")}
          className="w-full flex items-center gap-3 p-2.5 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all text-left"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/10"
            referrerPolicy="no-referrer"
          />
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-slate-100 truncate">
              {currentUser.name}
            </h4>
            <p className="text-xs text-slate-400 truncate">
              @{currentUser.username}
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
}
