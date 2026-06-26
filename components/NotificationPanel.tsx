"use client";

import React from "react";
import { useApp, Notification } from "../context/AppContext";
import { Heart, MessageSquare, UserPlus, Check, Trash2, ShieldAlert } from "lucide-react";

export default function NotificationPanel() {
  const {
    currentUser,
    notifications,
    markNotificationsAsRead,
    deleteNotification,
    acceptFriendRequest,
    rejectFriendRequest,
    friendRequests,
    setCurrentView,
    setActiveChatUserId,
  } = useApp();

  const myNotifications = notifications.filter(n => n.receiverId === currentUser?.id);

  const handleNotificationClick = (notif: Notification) => {
    // Mark this single notification as read and route appropriately
    if (notif.type === "message") {
      setActiveChatUserId(notif.senderId);
      setCurrentView("messages");
    } else if (notif.postId) {
      setCurrentView("feed");
    } else if (notif.type === "friend_request" || notif.type === "friend_accept") {
      // Keep on notifications to resolve
    }
  };

  return (
    <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-5 backdrop-blur-xl shadow-xl">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="font-bold text-lg text-slate-100">
            Notifications Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage your incoming engagement, alerts, and friend requests.
          </p>
        </div>
        
        {myNotifications.length > 0 && (
          <button
            onClick={markNotificationsAsRead}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 rounded-xl border border-white/10 transition-colors"
          >
            <Check className="w-3.5 h-3.5 text-blue-400" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {myNotifications.length > 0 ? (
        <div className="divide-y divide-white/5 max-h-[600px] overflow-y-auto pr-1">
          {myNotifications.map((notif) => {
            const isRead = notif.readStatus;
            
            // Icon assignment
            let Icon = Heart;
            let iconColor = "text-red-400 bg-red-500/10 border-red-500/20";
            let typeLabel = "liked your post";

            if (notif.type === "comment") {
              Icon = MessageSquare;
              iconColor = "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
              typeLabel = "commented on your post";
            } else if (notif.type === "friend_request") {
              Icon = UserPlus;
              iconColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
              typeLabel = "sent you a friend request";
            } else if (notif.type === "friend_accept") {
              Icon = UserPlus;
              iconColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
              typeLabel = "accepted your friend request";
            } else if (notif.type === "message") {
              Icon = MessageSquare;
              iconColor = "text-blue-400 bg-blue-500/10 border-blue-500/20";
              typeLabel = "sent you a direct message";
            }

            // Find matching pending friend request if relevant
            const matchingRequest = notif.type === "friend_request" 
              ? friendRequests.find(r => r.senderId === notif.senderId && r.status === "pending")
              : null;

            return (
              <div
                key={notif.id}
                className={`py-4 flex items-start justify-between gap-4 transition-all hover:bg-white/5 px-2 rounded-2xl ${
                  !isRead ? "bg-blue-600/10 border border-blue-500/10 font-medium" : ""
                }`}
              >
                {/* Left Side: Avatar & Message */}
                <div
                  className="flex gap-3.5 cursor-pointer flex-1"
                  onClick={() => handleNotificationClick(notif)}
                >
                  <div className="relative shrink-0">
                    <img
                      src={notif.senderAvatar}
                      alt={notif.senderName}
                      className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/10"
                      referrerPolicy="no-referrer"
                    />
                    <span className={`absolute -bottom-1 -right-1 w-5.5 h-5.5 rounded-full flex items-center justify-center border-2 border-[#0a0c14] ${iconColor}`}>
                      <Icon className="w-2.5 h-2.5" />
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-slate-200 leading-normal">
                      <span className="font-semibold text-white">
                        {notif.senderName}
                      </span>{" "}
                      {typeLabel}
                    </p>
                    {notif.commentText && (
                      <p className="text-[11px] text-slate-400 italic bg-white/5 p-2 rounded-xl border border-white/5 line-clamp-2 max-w-sm">
                        &quot;{notif.commentText}&quot;
                      </p>
                    )}
                    <p className="text-[10px] text-slate-500">
                      {notif.timestamp}
                    </p>

                    {/* Friend Request Action buttons */}
                    {matchingRequest && (
                      <div className="flex gap-2 pt-2.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            acceptFriendRequest(matchingRequest.id);
                          }}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
                        >
                          Accept
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            rejectFriendRequest(matchingRequest.id);
                          }}
                          className="px-4 py-1.5 border border-white/10 text-[10px] font-bold rounded-xl text-slate-400 hover:bg-white/10 transition-all"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Delete Notification Button */}
                <button
                  onClick={() => deleteNotification(notif.id)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white/10 text-slate-400 hover:text-red-400 transition-colors"
                  title="Remove Notification"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 text-slate-400 text-xs">
          <Trash2 className="w-8 h-8 mx-auto mb-3 opacity-30 text-blue-400" />
          <p className="font-semibold text-slate-300">All caught up!</p>
          <p className="opacity-75 mt-1">
            We will alert you when interactions arrive from your simulated friends.
          </p>
        </div>
      )}
    </div>
  );
}
