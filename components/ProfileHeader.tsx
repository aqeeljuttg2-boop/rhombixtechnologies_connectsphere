"use client";

import React from "react";
import { useApp, User } from "../context/AppContext";
import { MapPin, Link as LinkIcon, Calendar, CheckCircle, Settings, Users } from "lucide-react";

interface ProfileHeaderProps {
  user: User;
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  const { currentUser, setCurrentView } = useApp();

  const isOwnProfile = currentUser?.id === user.id;

  return (
    <div
      id={`profile-header-${user.id}`}
      className="bg-white/5 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-xl shadow-xl"
    >
      {/* Cover Image Container */}
      <div className="h-40 sm:h-48 relative bg-white/5">
        <img
          src={user.coverImage || "https://picsum.photos/seed/cover_default/800/300"}
          alt="Profile cover"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Profile Details Container */}
      <div className="px-6 pb-6 relative">
        {/* Absolute floating Avatar */}
        <div className="absolute -top-12 left-6">
          <div className="relative">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-[#0a0c14] shadow-xl"
              referrerPolicy="no-referrer"
            />
            {user.isOnline && (
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-[#0a0c14] rounded-full" />
            )}
          </div>
        </div>

        {/* Action button container on right */}
        <div className="flex justify-end pt-3">
          {isOwnProfile ? (
            <button
              onClick={() => setCurrentView("settings")}
              className="flex items-center gap-1.5 px-4 h-9 border border-white/10 bg-white/5 rounded-xl text-xs font-bold text-slate-200 hover:bg-white/10 transition-all"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <div className="h-9" /> // spacer
          )}
        </div>

        {/* User Identity Details */}
        <div className="mt-4 space-y-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-xl font-bold text-white">
                {user.name}
              </h2>
              {/* Add a verified badge for mock verified users */}
              {user.id.startsWith("user_") && (
                <CheckCircle className="w-4 h-4 text-blue-400 fill-blue-400/20" />
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              @{user.username}
            </p>
          </div>

          {/* Bio text */}
          {user.bio && (
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              {user.bio}
            </p>
          )}

          {/* Location / Website meta links */}
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
            {user.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span>{user.location}</span>
              </div>
            )}
            {user.website && (
              <div className="flex items-center gap-1">
                <LinkIcon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <a
                  href={user.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  {user.website.replace(/(^\w+:|^)\/\//, "")}
                </a>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span>Joined June 2026</span>
            </div>
          </div>

          {/* Statistics row */}
          <div className="flex items-center gap-6 pt-3.5 border-t border-white/5 text-xs font-semibold text-slate-200">
            <button className="hover:text-blue-400 flex items-center gap-1.5 transition-colors">
              <Users className="w-4 h-4 text-slate-400" />
              <span>{user.friends.length}</span>
              <span className="text-slate-400 font-medium">Friends</span>
            </button>
            <button className="hover:text-blue-400 flex items-center gap-1.5 transition-colors">
              <span>{user.followers.length}</span>
              <span className="text-slate-400 font-medium">Followers</span>
            </button>
            <button className="hover:text-blue-400 flex items-center gap-1.5 transition-colors">
              <span>{user.following.length}</span>
              <span className="text-slate-400 font-medium">Following</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
