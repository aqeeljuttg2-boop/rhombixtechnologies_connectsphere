"use client";

import React, { useState } from "react";
import { useApp, Post } from "../context/AppContext";
import CommentBox from "./CommentBox";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  Trash2,
  Edit3,
  CheckCircle,
  Sparkles,
} from "lucide-react";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const {
    currentUser,
    likePost,
    savePost,
    sharePost,
    deletePost,
    editPost,
    setCurrentView,
  } = useApp();

  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);

  const isAuthor = currentUser?.id === post.authorId;
  const isLiked = currentUser ? post.likes.includes(currentUser.id) : false;
  const isSaved = currentUser ? post.savedBy.includes(currentUser.id) : false;

  const handleLike = () => {
    if (!currentUser) return;
    likePost(post.id);
  };

  const handleSave = () => {
    if (!currentUser) return;
    savePost(post.id);
  };

  const handleShare = () => {
    sharePost(post.id);
    // Simple toast alert substitute
    alert("Post link copied to clipboard & shared successfully!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    editPost(post.id, editContent);
    setIsEditing(false);
    setShowMenu(false);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this post?")) {
      deletePost(post.id);
    }
  };

  // Helper to highlight #hashtags dynamically
  const formatContent = (text: string) => {
    return text.split(/(\s+)/).map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span
            key={index}
            className="text-blue-400 font-semibold cursor-pointer hover:underline"
            onClick={() => {
              // Direct search for hashtag
              alert(`Searching hashtag: ${part}`);
            }}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <motion.article
      id={`post-card-${post.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
      className="bg-white/5 border border-white/5 rounded-3xl shadow-lg backdrop-blur-xl hover:bg-white/[0.07] transition-all overflow-hidden"
    >
      {/* Top Author Details Row */}
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <button
            onClick={() => {
              if (post.authorId === "currentUser") {
                setCurrentView("profile");
              } else {
                // View this peer profile
                alert(`Viewing profile of ${post.authorName}`);
              }
            }}
            className="focus:outline-none"
          >
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="w-11 h-11 rounded-xl object-cover ring-2 ring-white/10"
              referrerPolicy="no-referrer"
            />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-semibold text-sm text-slate-100 leading-tight">
                {post.authorName}
              </h3>
              {/* Add a verified badge for verified mock accounts */}
              {post.authorId.startsWith("user_") && (
                <CheckCircle className="w-3.5 h-3.5 text-blue-400 fill-blue-400/20" />
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              @{post.authorUsername} • {post.timestamp}
            </p>
          </div>
        </div>

        {/* More Actions dropdown menu */}
        <div className="relative">
          <button
            id={`post-menu-btn-${post.id}`}
            onClick={() => setShowMenu(!showMenu)}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 text-slate-400 hover:text-white transition-all"
          >
            <MoreHorizontal className="w-4.5 h-4.5" />
          </button>

          <AnimatePresence>
            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.1 }}
                  className="absolute right-0 top-10 w-44 bg-zinc-950/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-1.5 z-20 text-xs"
                >
                  {isAuthor ? (
                    <>
                      <button
                        onClick={() => {
                          setIsEditing(true);
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-300 hover:bg-white/10 rounded-xl text-left font-medium"
                      >
                        <Edit3 className="w-4 h-4 text-slate-400" />
                        <span>Edit Post</span>
                      </button>
                      <button
                        onClick={handleDelete}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-xl text-left font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Post</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          alert("Thank you for reporting. Our safety team will review this post.");
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-300 hover:bg-white/10 rounded-xl text-left font-medium"
                      >
                        <span>Report Post</span>
                      </button>
                      <button
                        onClick={() => {
                          alert(`Blocked ${post.authorName}`);
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-xl text-left font-medium"
                      >
                        <span>Block User</span>
                      </button>
                    </>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Post Content */}
      <div className="px-5 pb-5 space-y-4">
        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-3">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full p-4 text-sm bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 min-h-[100px] text-slate-100 placeholder-slate-400"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-white/10 rounded-xl text-slate-400 hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/20"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <p className="text-[15px] text-slate-200 leading-relaxed break-words whitespace-pre-wrap">
            {formatContent(post.content)}
          </p>
        )}

        {/* Media Attachments Preview */}
        {post.mediaUrl && (
          <div className="relative rounded-2xl overflow-hidden border border-white/5 bg-white/5 max-h-[420px] flex items-center justify-center">
            <img
              src={post.mediaUrl}
              alt="Post attachment"
              className="object-cover w-full h-full max-h-[420px] hover:scale-[1.01] transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
      </div>

      {/* Action Footer Buttons (Like, Comment, Share, Save) */}
      <div className="px-5 py-3 bg-white/2 border-t border-white/5 flex items-center justify-between text-slate-400 text-xs font-semibold">
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Like Button */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl hover:bg-white/10 transition-colors ${
              isLiked
                ? "text-red-400 bg-red-500/10"
                : "hover:text-red-400"
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform duration-100 active:scale-125 ${
                isLiked ? "fill-red-400 text-red-400" : ""
              }`}
            />
            <span>{post.likes.length}</span>
          </button>

          {/* Comment toggle button */}
          <button
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl hover:bg-white/10 transition-colors ${
              showComments
                ? "text-blue-400 bg-blue-500/10"
                : "hover:text-blue-400"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{post.comments.length}</span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl hover:bg-white/10 hover:text-emerald-400 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>{post.sharesCount}</span>
          </button>
        </div>

        {/* Bookmark Save Button */}
        <button
          onClick={handleSave}
          className={`p-2.5 rounded-xl hover:bg-white/10 transition-colors ${
            isSaved
              ? "text-amber-400 bg-amber-500/10"
              : "hover:text-amber-400"
          }`}
          title="Save Post"
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? "fill-amber-400" : ""}`} />
        </button>
      </div>

      {/* Expandable Comments Drawer */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden bg-white/[0.02]"
          >
            <CommentBox post={post} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
