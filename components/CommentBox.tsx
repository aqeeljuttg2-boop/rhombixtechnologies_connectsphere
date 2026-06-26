"use client";

import React, { useState } from "react";
import { useApp, Post, Comment } from "../context/AppContext";
import { CornerDownRight, MessageSquare, Send } from "lucide-react";

interface CommentBoxProps {
  post: Post;
}

export default function CommentBox({ post }: CommentBoxProps) {
  const { currentUser, addComment, addReply } = useApp();
  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText);
    setCommentText("");
  };

  const handleAddReply = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    addReply(post.id, commentId, replyText);
    setReplyText("");
    setActiveReplyId(null);
  };

  return (
    <div className="border-t border-white/5 p-5 space-y-4">
      {/* Existing Comments List */}
      {post.comments.length > 0 ? (
        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {post.comments.map((comment) => (
            <div key={comment.id} className="space-y-2">
              {/* Commenter Row */}
              <div className="flex gap-3 text-sm">
                <img
                  src={comment.userAvatar}
                  alt={comment.userName}
                  className="w-8 h-8 rounded-xl object-cover mt-0.5 ring-1 ring-white/10"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 bg-white/5 p-3 rounded-2xl border border-white/5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-100 text-xs">
                      {comment.userName}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {comment.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {comment.text}
                  </p>
                </div>
              </div>

              {/* Nested Replies */}
              {comment.replies.length > 0 && (
                <div className="pl-8 space-y-2.5">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="flex gap-2.5 text-xs text-slate-400">
                      <CornerDownRight className="w-4 h-4 text-white/20 shrink-0 mt-0.5" />
                      <img
                        src={reply.userAvatar}
                        alt={reply.userName}
                        className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/10"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-semibold text-slate-200 text-[11px]">
                            {reply.userName}
                          </span>
                          <span className="text-[9px] text-slate-500">
                            {reply.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300">
                          {reply.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply trigger Form */}
              <div className="pl-8">
                {activeReplyId === comment.id ? (
                  <form
                    onSubmit={(e) => handleAddReply(e, comment.id)}
                    className="flex gap-2 mt-2"
                  >
                    <input
                      type="text"
                      placeholder={`Reply to ${comment.userName.split(" ")[0]}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 text-xs px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/20"
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveReplyId(null)}
                      className="text-xs text-slate-400 hover:text-white px-2 py-1 transition-all"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  currentUser && (
                    <button
                      onClick={() => {
                        setActiveReplyId(comment.id);
                        setReplyText("");
                      }}
                      className="text-[10px] text-slate-400 hover:text-white font-medium ml-1.5 transition-all"
                    >
                      Reply
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-slate-400 text-xs">
          <MessageSquare className="w-5 h-5 mx-auto mb-1.5 opacity-40" />
          <p>No comments yet. Start the conversation!</p>
        </div>
      )}

      {/* Comment Input Box */}
      {currentUser ? (
        <form onSubmit={handleAddComment} className="flex gap-3">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-9 h-9 rounded-xl object-cover shrink-0 ring-1 ring-white/10"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Add an engaging comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full text-xs h-9 pl-4 pr-11 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-100 placeholder-slate-400 transition-all"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-40 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-slate-500 text-center">
          Please log in to leave comments.
        </p>
      )}
    </div>
  );
}
