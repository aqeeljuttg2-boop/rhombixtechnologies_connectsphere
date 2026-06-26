"use client";

import React from "react";
import { useApp, User } from "../context/AppContext";
import { UserPlus, UserMinus, MessageSquare, Check, MapPin } from "lucide-react";

interface UserCardProps {
  user: User;
}

export default function UserCard({ user }: UserCardProps) {
  const {
    currentUser,
    friendRequests,
    sendFriendRequest,
    removeFriend,
    setCurrentView,
    setActiveChatUserId,
  } = useApp();

  if (!currentUser) return null;

  const isFriend = currentUser.friends.includes(user.id);
  const sentRequest = friendRequests.find(
    (r) => r.senderId === currentUser.id && r.receiverId === user.id && r.status === "pending"
  );
  const hasIncomingRequest = friendRequests.find(
    (r) => r.senderId === user.id && r.receiverId === currentUser.id && r.status === "pending"
  );

  const handleConnect = () => {
    if (isFriend) {
      if (confirm(`Are you sure you want to remove ${user.name} from your friends list?`)) {
        removeFriend(user.id);
      }
    } else if (!sentRequest) {
      sendFriendRequest(user.id);
    }
  };

  const handleMessage = () => {
    setActiveChatUserId(user.id);
    setCurrentView("messages");
  };

  return (
    <div
      id={`user-card-${user.id}`}
      className="bg-white/5 border border-white/5 rounded-3xl p-4 flex items-center justify-between gap-4 backdrop-blur-xl shadow-lg hover:bg-white/[0.07] transition-all text-xs"
    >
      {/* Left side: Avatar and info details */}
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={user.avatar}
          alt={user.name}
          className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/10"
          referrerPolicy="no-referrer"
        />
        <div className="min-w-0">
          <h4 className="font-bold text-slate-100 text-xs truncate leading-tight">
            {user.name}
          </h4>
          <p className="text-[10px] text-slate-400 truncate mt-0.5">
            @{user.username}
          </p>
          {user.location && (
            <div className="flex items-center gap-1 text-[9px] text-slate-400 mt-1">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{user.location}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right side: Follow/message triggers */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Chat message shortcut */}
        <button
          onClick={handleMessage}
          className="w-8 h-8 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all"
          title={`Message ${user.name.split(" ")[0]}`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
        </button>

        {/* Add Friend Trigger */}
        <button
          onClick={handleConnect}
          className={`h-8 px-3.5 rounded-xl font-bold text-[10px] transition-all flex items-center gap-1.5 ${
            isFriend
              ? "bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20"
              : sentRequest
              ? "bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
          }`}
          disabled={!!sentRequest}
        >
          {isFriend ? (
            <>
              <UserMinus className="w-3.5 h-3.5" />
              <span>Remove</span>
            </>
          ) : sentRequest ? (
            <>
              <Check className="w-3.5 h-3.5 animate-pulse text-amber-400" />
              <span>Sent</span>
            </>
          ) : (
            <>
              <UserPlus className="w-3.5 h-3.5" />
              <span>Connect</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
