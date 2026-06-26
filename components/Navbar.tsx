"use client";

import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Search, Bell, Moon, Sun, Sparkles, MessageSquare, LogOut, Check } from "lucide-react";

export default function Navbar() {
  const {
    currentUser,
    searchQuery,
    setSearchQuery,
    setCurrentView,
    isDarkMode,
    toggleTheme,
    notifications,
    logout,
  } = useApp();

  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const unreadNotifs = notifications.filter((n) => !n.readStatus).length;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (e.target.value) {
      setShowSearchDropdown(true);
    } else {
      setShowSearchDropdown(false);
    }
  };

  const handleLogoClick = () => {
    if (currentUser) {
      setCurrentView("feed");
    } else {
      setCurrentView("landing");
    }
    setSearchQuery("");
  };

  return (
    <header
      id="app-navbar"
      className="h-20 w-full border-b border-white/5 bg-white/5 backdrop-blur-xl px-8 flex items-center justify-between sticky top-0 z-40 transition-colors duration-200"
    >
      {/* Brand logo */}
      <button
        id="navbar-logo"
        onClick={handleLogoClick}
        className="flex items-center gap-3 focus:outline-none group text-left"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 transition-transform group-hover:scale-105 duration-200">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <span className="font-bold text-xl text-white tracking-tight leading-none block">
            ConnectSphere
          </span>
          <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase leading-none block mt-1">
            Social AI Engine
          </span>
        </div>
      </button>

      {/* Conditional search bar if logged in */}
      {currentUser && (
        <div className="relative max-w-md w-full mx-4 hidden md:block">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="navbar-search-input"
              type="text"
              placeholder="Search ConnectSphere..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setShowSearchDropdown(true)}
              onBlur={() => setTimeout(() => setShowSearchDropdown(false), 200)}
              className="w-full h-10 pl-11 pr-4 bg-white/5 border border-white/10 rounded-full text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-150"
            />
          </div>

          {/* Search suggestions dropdown */}
          {showSearchDropdown && searchQuery.trim() && (
            <div className="absolute top-12 left-0 right-0 bg-zinc-950/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl p-3 z-50 text-xs text-slate-400 max-h-60 overflow-y-auto">
              <span className="font-semibold text-[10px] uppercase tracking-wider text-slate-500 block mb-2 px-2">
                Search Filters Applied
              </span>
              <button
                onMouseDown={() => {
                  setCurrentView("explore");
                  setShowSearchDropdown(false);
                }}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/10 text-left text-slate-200 font-medium"
              >
                <Search className="w-4 h-4 text-slate-400" />
                <span>Show all matching results for &quot;{searchQuery}&quot;</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Right widgets */}
      <div className="flex items-center gap-4">
        {currentUser ? (
          <>
            {/* Quick Messages */}
            <button
              id="navbar-messages-btn"
              onClick={() => setCurrentView("messages")}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 text-slate-300 hover:text-white relative transition-colors duration-150"
              title="Chat Messages"
            >
              <MessageSquare className="w-4.5 h-4.5" />
            </button>

            {/* Quick Notifications bell */}
            <button
              id="navbar-notif-btn"
              onClick={() => setCurrentView("notifications")}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 text-slate-300 hover:text-white relative transition-colors duration-150"
              title="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadNotifs > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-blue-500 rounded-full animate-ping" />
              )}
            </button>

            {/* User details trigger */}
            <div className="h-8 w-px bg-white/10 mx-2 hidden sm:block" />

            <button
              id="navbar-avatar-btn"
              onClick={() => setCurrentView("profile")}
              className="flex items-center gap-3 pl-1 pr-3 py-1 rounded-full border border-transparent hover:border-white/10 hover:bg-white/5 transition-all text-left"
            >
              <div className="relative">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-white/10"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#0a0c14] rounded-full" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-100 truncate max-w-[80px]">
                  {currentUser.name.split(" ")[0]}
                </p>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                  @{currentUser.username}
                </p>
              </div>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <button
              id="navbar-login-btn"
              onClick={() => setCurrentView("login")}
              className="text-xs font-medium text-slate-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
            >
              Log In
            </button>
            <button
              id="navbar-register-btn"
              onClick={() => setCurrentView("register")}
              className="text-xs font-semibold bg-blue-600 text-white px-4 py-1.5 rounded-full hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all"
            >
              Sign Up
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
