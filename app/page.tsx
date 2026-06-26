"use client";

import React, { useState, useRef, useEffect } from "react";
import { useApp, Post, User, ViewType } from "../context/AppContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PostCard from "../components/PostCard";
import ChatWindow from "../components/ChatWindow";
import NotificationPanel from "../components/NotificationPanel";
import UserCard from "../components/UserCard";
import ProfileHeader from "../components/ProfileHeader";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Image as ImageIcon,
  Send,
  Hash,
  ShieldCheck,
  TrendingUp,
  Sliders,
  X,
  MessageSquare,
  Users,
  PenSquare,
  Search,
  CheckCircle,
  Clock,
} from "lucide-react";

export default function Home() {
  const {
    currentUser,
    currentView,
    setCurrentView,
    posts,
    users,
    createPost,
    searchQuery,
    setSearchQuery,
    selectedHashtag,
    setSelectedHashtag,
    isDarkMode,
    messages,
    friendRequests,
    enhanceCaption,
    activeChatUserId,
    setActiveChatUserId,
  } = useApp();

  // Local Post Creator states
  const [newPostText, setNewPostText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  // AI caption aid states
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedVersions, setEnhancedVersions] = useState<{ short: string; creative: string; thoughtful: string } | null>(null);
  const [selectedTone, setSelectedTone] = useState("engaging");

  // Registration/Login inputs
  const { login, registerUser } = useApp();
  const [authEmail, setAuthEmail] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile Edit fields
  const [editName, setEditName] = useState(currentUser?.name || "");
  const [editBio, setEditBio] = useState(currentUser?.bio || "");
  const [editLocation, setEditLocation] = useState(currentUser?.location || "");
  const [editWebsite, setEditWebsite] = useState(currentUser?.website || "");
  const { updateProfile, updatePrivacy } = useApp();

  // Settings privacy fields
  const [isPrivate, setIsPrivate] = useState(currentUser?.isPrivate || false);
  const [whoCanRequest, setWhoCanRequest] = useState(currentUser?.whoCanRequest || "everyone");
  const [whoCanViewPosts, setWhoCanViewPosts] = useState(currentUser?.whoCanViewPosts || "everyone");

  // Sync form states with currentUser once logged in
  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name || "");
      setEditBio(currentUser.bio || "");
      setEditLocation(currentUser.location || "");
      setEditWebsite(currentUser.website || "");
      setIsPrivate(currentUser.isPrivate || false);
      setWhoCanRequest(currentUser.whoCanRequest || "everyone");
      setWhoCanViewPosts(currentUser.whoCanViewPosts || "everyone");
    }
  }, [currentUser]);

  // Handle file selection preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create local temporary preview URL
      const previewUrl = URL.createObjectURL(file);
      setFilePreview(previewUrl);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
      setFilePreview(null);
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() && !filePreview) return;
    
    createPost(
      newPostText,
      filePreview || undefined,
      filePreview ? "image" : undefined
    );

    // Reset creator state
    setNewPostText("");
    setSelectedFile(null);
    setFilePreview(null);
    setEnhancedVersions(null);
  };

  // AI helper trigger
  const handleAIEnhance = async () => {
    if (!newPostText.trim()) {
      alert("Please enter a draft caption to enhance first.");
      return;
    }
    setIsEnhancing(true);
    const results = await enhanceCaption(newPostText, selectedTone);
    if (results) {
      setEnhancedVersions(results);
    } else {
      alert("Caption enhancement failed. Please ensure your Gemini API Key is configured.");
    }
    setIsEnhancing(false);
  };

  const selectAIVersion = (text: string) => {
    setNewPostText(text);
    setEnhancedVersions(null);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: editName,
      bio: editBio,
      location: editLocation,
      website: editWebsite,
    });
    alert("Profile details updated successfully!");
    setCurrentView("profile");
  };

  const handleSavePrivacy = (e: React.FormEvent) => {
    e.preventDefault();
    updatePrivacy({
      isPrivate,
      whoCanRequest: whoCanRequest as any,
      whoCanViewPosts: whoCanViewPosts as any,
    });
    alert("Privacy settings updated successfully!");
  };

  // Filter posts based on search queries and hashtags
  const filteredPosts = posts.filter((post) => {
    const matchQuery = searchQuery
      ? post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.authorUsername.toLowerCase().includes(searchQuery.toLowerCase())
      : true;

    const matchHashtag = selectedHashtag
      ? post.content.toLowerCase().includes(selectedHashtag.toLowerCase())
      : true;

    return matchQuery && matchHashtag;
  });

  // Calculate stats for widgets
  const myPostsCount = posts.filter((p) => p.authorId === currentUser?.id).length;
  const suggestedFollowPeers = users.filter(
    (u) => u.id !== currentUser?.id && !currentUser?.friends.includes(u.id)
  );

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#0a0c14] text-slate-100 transition-colors duration-200">
        <Navbar />

        {/* NOT LOGGED IN VIEWS */}
        {!currentUser && (
          <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden px-4 py-16">
            {/* Soft background glows */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />

            <AnimatePresence mode="wait">
              {currentView === "landing" && (
                <motion.div
                  key="landing"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="max-w-2xl text-center space-y-7 z-10 bg-white/5 border border-white/5 backdrop-blur-2xl p-8 sm:p-12 rounded-3xl shadow-2xl"
                >
                  <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-xs font-semibold text-slate-300">
                    <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
                    <span>Experience The Next Generation Social Media</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-none">
                    Connect with Ideas. <br />
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-teal-400">
                      Powered by Intelligent AI.
                    </span>
                  </h1>

                  <p className="text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                    ConnectSphere bridges human dialogue with adaptive AI simulation. Share thoughts, publish spatial designs, and experience direct messaging with autonomous peers powered by the Gemini API.
                  </p>

                  <div className="flex items-center justify-center gap-3 pt-4">
                    <button
                      id="landing-btn-login"
                      onClick={() => setCurrentView("login")}
                      className="px-8 py-3.5 bg-blue-600 text-white font-bold text-sm rounded-2xl hover:bg-blue-500 hover:scale-[1.02] transition-all cursor-pointer shadow-lg shadow-blue-500/20"
                    >
                      Launch Application
                    </button>
                    <button
                      id="landing-btn-register"
                      onClick={() => setCurrentView("register")}
                      className="px-8 py-3.5 border border-white/10 bg-white/5 rounded-2xl font-bold text-sm text-slate-200 hover:bg-white/10 transition-all cursor-pointer"
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Portfolio Note */}
                  <p className="text-[10px] text-slate-500 font-mono pt-8 uppercase tracking-widest">
                    DEPLOYED ON CLOUD RUN CONTAINER • SECURE SERVER PROXIES
                  </p>
                </motion.div>
              )}

              {currentView === "login" && (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full max-w-md bg-white/5 border border-white/5 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl space-y-6 z-10"
                >
                  <div className="text-center space-y-2">
                    <h2 className="font-extrabold text-2xl text-white">
                      Welcome back
                    </h2>
                    <p className="text-xs text-slate-400">
                      Sign in instantly with any email address
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (authEmail.trim()) {
                        login(authEmail);
                      }
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Email Address
                      </label>
                      <input
                        id="login-email-input"
                        type="email"
                        placeholder="yourname@domain.com"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        required
                        className="w-full h-11 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                      />
                    </div>

                    <button
                      id="login-submit-btn"
                      type="submit"
                      className="w-full h-11 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all"
                    >
                      Authenticate Account
                    </button>
                  </form>

                  {/* Dev Sandbox Quick Logins */}
                  <div className="border-t border-white/5 pt-5 space-y-3.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">
                      Quick Sandbox Presets
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => login("sarah@connectsphere.io")}
                        className="p-3 bg-white/5 border border-white/5 hover:border-white/15 rounded-xl text-left hover:bg-white/10 text-[10px] space-y-1 transition-all"
                      >
                        <span className="font-bold block text-slate-200">Sarah Jenkins</span>
                        <span className="text-slate-400 block truncate">Designer</span>
                      </button>
                      <button
                        onClick={() => login("marcus@connectsphere.io")}
                        className="p-3 bg-white/5 border border-white/5 hover:border-white/15 rounded-xl text-left hover:bg-white/10 text-[10px] space-y-1 transition-all"
                      >
                        <span className="font-bold block text-slate-200">Marcus Chen</span>
                        <span className="text-slate-400 block truncate">Developer</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-center pt-2">
                    <button
                      onClick={() => setCurrentView("register")}
                      className="text-xs text-blue-400 hover:underline font-medium"
                    >
                      Don&apos;t have an account? Sign Up
                    </button>
                  </div>
                </motion.div>
              )}

              {currentView === "register" && (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full max-w-md bg-white/5 border border-white/5 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl space-y-5 z-10"
                >
                  <div className="text-center space-y-2">
                    <h2 className="font-extrabold text-2xl text-white">
                      Create Account
                    </h2>
                    <p className="text-xs text-slate-400">
                      Join the next-gen social network sandbox
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (registerName && registerUsername && registerEmail) {
                        registerUser(registerName, registerUsername, registerEmail);
                      }
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        required
                        className="w-full h-11 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Username
                      </label>
                      <input
                        type="text"
                        placeholder="johndoe_dev"
                        value={registerUsername}
                        onChange={(e) => setRegisterUsername(e.target.value)}
                        required
                        className="w-full h-11 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="john@example.com"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        required
                        className="w-full h-11 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all mt-3"
                    >
                      Complete Registration
                    </button>
                  </form>

                  <div className="text-center pt-2">
                    <button
                      onClick={() => setCurrentView("login")}
                      className="text-xs text-blue-400 hover:underline font-medium"
                    >
                      Already have an account? Log In
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        )}

        {/* LOGGED IN VIEWS */}
        {currentUser && (
          <div className="max-w-7xl w-full mx-auto flex flex-1">
            {/* Left Sidebar */}
            <Sidebar />

            {/* Middle Main Content pane */}
            <main className="flex-1 p-6 overflow-x-hidden">
              <AnimatePresence mode="wait">
                {/* 1. HOME FEED VIEW */}
                {currentView === "feed" && (
                  <motion.div
                    key="feed"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                  >
                    {/* Page Header title */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="text-xl font-bold text-white">
                          Timeline Feed
                        </h1>
                        <p className="text-xs text-slate-400 mt-1">
                          See recent updates and insights from your professional circle.
                        </p>
                      </div>

                      {/* Display Hashtag Filter indicator if selected */}
                      {selectedHashtag && (
                        <div className="flex items-center gap-1.5 bg-blue-500/10 text-blue-400 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-blue-500/25">
                          <Hash className="w-3.5 h-3.5" />
                          <span>Filtering by {selectedHashtag}</span>
                          <button
                            onClick={() => setSelectedHashtag(null)}
                            className="hover:text-red-400 shrink-0 ml-1.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Post Creator component */}
                    <div className="bg-white/5 border border-white/5 rounded-3xl p-5 shadow-xl space-y-4 backdrop-blur-xl">
                      <div className="flex gap-3">
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="w-10 h-10 rounded-xl object-cover shrink-0 ring-2 ring-white/10"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1">
                          <textarea
                            id="post-creator-textarea"
                            placeholder="Share an interesting technical design, idea, or travel post..."
                            value={newPostText}
                            onChange={(e) => setNewPostText(e.target.value)}
                            className="w-full bg-transparent text-sm border-0 focus:ring-0 p-1 resize-none placeholder-slate-400 text-slate-100 focus:outline-none min-h-[75px]"
                          />
                        </div>
                      </div>

                      {/* Dynamic Attachment Image Preview */}
                      {filePreview && (
                        <div className="relative rounded-2xl overflow-hidden border border-white/10 max-h-56 flex items-center justify-center bg-[#0a0c14]/40">
                          <img
                            src={filePreview}
                            alt="selected file preview"
                            className="object-cover w-full h-full max-h-56"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            onClick={handleClearFile}
                            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {/* AI Enhanced Option Cards */}
                      {enhancedVersions && (
                        <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-4 space-y-3">
                          <div className="flex items-center justify-between text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                            <span className="flex items-center gap-1.5 font-mono">
                              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-400" /> Gemini Suggestions
                            </span>
                            <button
                              onClick={() => setEnhancedVersions(null)}
                              className="text-slate-400 hover:text-white transition-colors"
                            >
                              Dismiss
                            </button>
                          </div>
                          
                          <div className="grid gap-2 text-xs">
                            <button
                              onClick={() => selectAIVersion(enhancedVersions.short)}
                              className="p-3 border border-white/5 hover:border-blue-500/30 rounded-xl text-left bg-[#0a0c14]/40 hover:bg-[#0a0c14]/80 text-slate-200 transition-colors"
                            >
                              <span className="font-bold block text-[10px] text-slate-400 mb-1">SHORT</span>
                              {enhancedVersions.short}
                            </button>
                            <button
                              onClick={() => selectAIVersion(enhancedVersions.creative)}
                              className="p-3 border border-white/5 hover:border-blue-500/30 rounded-xl text-left bg-[#0a0c14]/40 hover:bg-[#0a0c14]/80 text-slate-200 transition-colors"
                            >
                              <span className="font-bold block text-[10px] text-slate-400 mb-1">CREATIVE</span>
                              {enhancedVersions.creative}
                            </button>
                            <button
                              onClick={() => selectAIVersion(enhancedVersions.thoughtful)}
                              className="p-3 border border-white/5 hover:border-blue-500/30 rounded-xl text-left bg-[#0a0c14]/40 hover:bg-[#0a0c14]/80 text-slate-200 transition-colors"
                            >
                              <span className="font-bold block text-[10px] text-slate-400 mb-1">PROFESSIONAL</span>
                              {enhancedVersions.thoughtful}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Tool Actions Row */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/5">
                        <div className="flex items-center gap-2">
                          {/* File upload connector */}
                          <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                          />
                          <button
                            id="post-creator-attach-btn"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                            title="Attach Image"
                          >
                            <ImageIcon className="w-4 h-4" />
                          </button>

                          {/* AI Copywriting selection dropdown */}
                          <div className="flex items-center gap-1.5">
                            <select
                              value={selectedTone}
                              onChange={(e) => setSelectedTone(e.target.value)}
                              className="h-9 px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="engaging" className="bg-[#0a0c14]">Engaging</option>
                              <option value="professional" className="bg-[#0a0c14]">Professional</option>
                              <option value="technical" className="bg-[#0a0c14]">Technical</option>
                              <option value="playful" className="bg-[#0a0c14]">Playful</option>
                            </select>

                            <button
                              id="btn-ai-caption"
                              onClick={handleAIEnhance}
                              disabled={isEnhancing || !newPostText.trim()}
                              className="h-9 px-3.5 border border-blue-500/25 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-40"
                              title="Optimize post with Gemini AI"
                            >
                              <Sparkles className={`w-3.5 h-3.5 ${isEnhancing ? "animate-spin" : ""}`} />
                              <span>{isEnhancing ? "AI..." : "AI Enhance"}</span>
                            </button>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <button
                          id="btn-submit-post"
                          onClick={handleCreatePost}
                          disabled={!newPostText.trim() && !filePreview}
                          className="h-9 px-4 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 disabled:opacity-40 transition-all flex items-center gap-1.5 shadow-lg shadow-blue-500/20"
                        >
                          <span>Publish Post</span>
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Timeline Posts stream */}
                    <div className="space-y-5">
                      {filteredPosts.length > 0 ? (
                        filteredPosts.map((post) => (
                          <PostCard key={post.id} post={post} />
                        ))
                      ) : (
                        <div className="text-center py-20 bg-white/5 border border-white/5 rounded-3xl">
                          <X className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                          <h4 className="font-semibold text-sm text-slate-200">
                            No posts found
                          </h4>
                          <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                            We couldn&apos;t find any items matching your active filter. Try resetting search queries or tags.
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* 2. EXPLORE PAGE VIEW */}
                {currentView === "explore" && (
                  <motion.div
                    key="explore"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="text-xl font-bold text-white">
                        Explore Hub
                      </h1>
                      <p className="text-xs text-slate-400 mt-1">
                        Discover trending topics, active community members, and media galleries.
                      </p>
                    </div>

                    {/* Mobile visible search bar */}
                    <div className="relative md:hidden">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search users or tags..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-10 pl-9 pr-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    {/* Suggested Hashtags list */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Trending Hashtags
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {["#uidesign", "#nextjs", "#webdev", "#photography", "#typescript"].map((tag) => (
                          <button
                            key={tag}
                            onClick={() => {
                              setSelectedHashtag(tag);
                              setCurrentView("feed");
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/10 hover:border-white/20 hover:text-white transition-all shadow-sm"
                          >
                            <Hash className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{tag.replace("#", "")}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Grid of Users Search / suggested */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Search Results / Suggested Members
                      </span>
                      <div className="grid sm:grid-cols-2 gap-3.5">
                        {users
                          .filter((u) => u.id !== currentUser.id)
                          .map((u) => (
                            <UserCard key={u.id} user={u} />
                          ))}
                      </div>
                    </div>

                    {/* Media Gallery Grid */}
                    <div className="space-y-3 pt-4">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Media Showcase Gallery
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {posts
                          .filter((p) => p.mediaUrl)
                          .map((p) => (
                            <div
                              key={p.id}
                              onClick={() => {
                                setCurrentView("feed");
                              }}
                              className="aspect-square rounded-2xl overflow-hidden relative cursor-pointer group bg-white/5 border border-white/5"
                            >
                              <img
                                src={p.mediaUrl}
                                alt="explore media item"
                                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold p-2.5 text-center">
                                <span className="line-clamp-2">{p.content}</span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. MESSAGES VIEW */}
                {currentView === "messages" && (
                  <motion.div
                    key="messages"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="h-[calc(100vh-8rem)] flex border border-white/5 rounded-3xl bg-white/5 backdrop-blur-2xl overflow-hidden shadow-2xl"
                  >
                    {/* Active Conversations list pane */}
                    <div className="w-80 flex flex-col h-full shrink-0 border-r border-white/5 bg-white/2">
                      <div className="p-4 border-b border-white/5">
                        <h2 className="font-bold text-sm text-white">
                          Direct Messages
                        </h2>
                      </div>

                      <div className="flex-1 overflow-y-auto divide-y divide-white/5 p-2 space-y-1">
                        {users
                          .filter((u) => u.id !== currentUser.id)
                          .map((peer) => {
                            // Find last message preview
                            const peerMsgs = messages.filter(
                              (m) =>
                                (m.senderId === "currentUser" && m.receiverId === peer.id) ||
                                (m.senderId === peer.id && m.receiverId === "currentUser")
                            );
                            const lastMsg = peerMsgs[peerMsgs.length - 1];
                            const isSelected = activeChatUserId === peer.id;

                            return (
                              <button
                                key={peer.id}
                                onClick={() => setActiveChatUserId(peer.id)}
                                className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all ${
                                  isSelected
                                    ? "bg-white/10 text-white"
                                    : "hover:bg-white/5 text-slate-300 hover:text-white"
                                }`}
                              >
                                <div className="relative shrink-0">
                                  <img
                                    src={peer.avatar}
                                    alt={peer.name}
                                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/10"
                                    referrerPolicy="no-referrer"
                                  />
                                  {peer.isOnline && (
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#0a0c14] rounded-full" />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold text-xs text-white">
                                      {peer.name}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                    {lastMsg ? lastMsg.text : "Start a new conversation..."}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                      </div>
                    </div>

                    {/* Messages text stream */}
                    <ChatWindow />
                  </motion.div>
                )}

                {/* 4. NOTIFICATIONS HUB VIEW */}
                {currentView === "notifications" && (
                  <motion.div
                    key="notifications"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <NotificationPanel />
                  </motion.div>
                )}

                {/* 5. SETTINGS PAGE VIEW */}
                {currentView === "settings" && (
                  <motion.div
                    key="settings"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="max-w-xl mx-auto space-y-6"
                  >
                    <div>
                      <h1 className="text-xl font-bold text-white">
                        Platform Settings
                      </h1>
                      <p className="text-xs text-slate-400 mt-1">
                        Customize your identity, account privacy options, and security access.
                      </p>
                    </div>

                    {/* 5A. Edit profile details card */}
                    <div className="bg-white/5 border border-white/5 rounded-3xl p-5 space-y-4 shadow-xl backdrop-blur-xl">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                        <PenSquare className="w-5 h-5 text-slate-400" />
                        <h2 className="font-bold text-sm text-white">
                          Edit Profile Details
                        </h2>
                      </div>

                      <form onSubmit={handleUpdateProfile} className="space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">
                              Display Name
                            </label>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full h-9 px-3 bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:ring-1 focus:ring-blue-500 rounded-xl"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">
                              Location Link
                            </label>
                            <input
                              type="text"
                              value={editLocation}
                              onChange={(e) => setEditLocation(e.target.value)}
                              placeholder="e.g. Seattle, WA"
                              className="w-full h-9 px-3 bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:ring-1 focus:ring-blue-500 rounded-xl"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">
                             Personal Website
                          </label>
                          <input
                            type="text"
                            value={editWebsite}
                            onChange={(e) => setEditWebsite(e.target.value)}
                            placeholder="e.g. https://myportfolio.io"
                            className="w-full h-9 px-3 bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:ring-1 focus:ring-blue-500 rounded-xl"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">
                            Bio Description
                          </label>
                          <textarea
                            value={editBio}
                            onChange={(e) => setEditBio(e.target.value)}
                            className="w-full p-3 bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:ring-1 focus:ring-blue-500 rounded-xl min-h-[80px]"
                          />
                        </div>

                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all"
                          >
                            Save Profile Info
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* 5B. Account Privacy settings */}
                    <div className="bg-white/5 border border-white/5 rounded-3xl p-5 space-y-4 shadow-xl backdrop-blur-xl">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                        <Sliders className="w-5 h-5 text-slate-400" />
                        <h2 className="font-bold text-sm text-white">
                          Privacy & Account Settings
                        </h2>
                      </div>

                      <form onSubmit={handleSavePrivacy} className="space-y-4 text-xs text-slate-300">
                        {/* Public Private toggle */}
                        <div className="flex items-center justify-between bg-white/2 p-3.5 rounded-2xl border border-white/5">
                          <div>
                            <span className="font-bold text-white block mb-0.5">
                              Private Profile
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Only approved friends can view your timeline post uploads.
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={isPrivate}
                            onChange={(e) => setIsPrivate(e.target.checked)}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded cursor-pointer"
                          />
                        </div>

                        {/* Request selectors */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="space-y-1.5">
                            <span className="font-semibold block text-white">
                              Friend Requests
                            </span>
                            <select
                              value={whoCanRequest}
                              onChange={(e) => setWhoCanRequest(e.target.value as "everyone" | "friends_of_friends")}
                              className="w-full h-9 bg-[#0a0c14] border border-white/10 rounded-xl px-2.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="everyone" className="bg-[#0a0c14]">Everyone</option>
                              <option value="friends_of_friends" className="bg-[#0a0c14]">Friends of Friends</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <span className="font-semibold block text-white">
                              Post Visibility
                            </span>
                            <select
                              value={whoCanViewPosts}
                              onChange={(e) => setWhoCanViewPosts(e.target.value as "everyone" | "friends")}
                              className="w-full h-9 bg-[#0a0c14] border border-white/10 rounded-xl px-2.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="everyone" className="bg-[#0a0c14]">Public (Everyone)</option>
                              <option value="friends" className="bg-[#0a0c14]">Friends Only</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all"
                          >
                            Save Settings
                          </button>
                        </div>
                      </form>
                    </div>
                  </motion.div>
                )}

                {/* 6. USER PROFILE PAGE VIEW */}
                {currentView === "profile" && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                  >
                    <ProfileHeader user={currentUser} />

                    {/* Posts listings segment */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2 text-sm font-bold text-slate-400">
                        <span className="text-white border-b-2 border-white pb-2 px-1">
                          My Posts ({myPostsCount})
                        </span>
                      </div>

                      <div className="grid gap-5">
                        {posts
                          .filter((p) => p.authorId === currentUser.id)
                          .map((post) => (
                            <PostCard key={post.id} post={post} />
                          ))}

                        {myPostsCount === 0 && (
                          <div className="text-center py-12 bg-white/5 border border-white/5 rounded-3xl text-xs text-slate-400">
                            <PenSquare className="w-6 h-6 mx-auto mb-1.5 opacity-50" />
                            <p>You haven&apos;t written any posts yet. Use the timeline feed to write one!</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Right Column: Interactive Widgets sidebar */}
            {currentView !== "messages" && (
              <aside className="w-80 h-[calc(100vh-4rem)] sticky top-16 border-l border-white/5 p-5 space-y-6 hidden lg:block shrink-0 bg-white/2 backdrop-blur-md">
                {/* 1. Quick Stats Banner */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center relative overflow-hidden shadow-lg">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-blue-200 uppercase tracking-widest block leading-none">
                      Active Status
                    </span>
                    <h3 className="font-extrabold text-base tracking-tight leading-none">
                      {currentUser.name.split(" ")[0]}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg text-[9px] font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>ONLINE</span>
                  </div>
                </div>

                {/* 2. Suggested Connections */}
                {suggestedFollowPeers.length > 0 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Connect Suggestions
                    </span>
                    <div className="space-y-2">
                      {suggestedFollowPeers.map((peer) => (
                        <UserCard key={peer.id} user={peer} />
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Trending Topics list */}
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Trending tags
                  </span>
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-3 shadow-sm text-xs">
                    {[
                      { tag: "#uidesign", count: "128 posts", active: true },
                      { tag: "#nextjs", count: "89 posts", active: false },
                      { tag: "#webdev", count: "72 posts", active: false },
                      { tag: "#photography", count: "64 posts", active: false },
                    ].map((item) => (
                      <button
                        key={item.tag}
                        onClick={() => {
                          setSelectedHashtag(item.tag);
                          setCurrentView("feed");
                        }}
                        className="w-full flex items-center justify-between text-left text-slate-300 hover:text-blue-400 transition-colors"
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          <Hash className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>{item.tag.replace("#", "")}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {item.count}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Real-time Sandbox activities logs */}
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Active System Log
                  </span>
                  <div className="bg-[#0a0c14]/40 border border-white/5 rounded-2xl p-3.5 font-mono text-[9px] text-slate-400 space-y-2 leading-relaxed">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                      <span className="font-bold text-slate-300">Sandbox state: Healthy</span>
                    </div>
                    <p>• Connected with Gemini engine</p>
                    <p>• Multi-user replies active</p>
                    <p>• Local storage synced</p>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
