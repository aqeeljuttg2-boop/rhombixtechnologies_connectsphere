"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Types
export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  coverImage: string;
  bio: string;
  location: string;
  website: string;
  followers: string[]; // User IDs
  following: string[]; // User IDs
  friends: string[]; // User IDs
  isPrivate: boolean;
  whoCanRequest: "everyone" | "friends_of_friends";
  whoCanViewPosts: "everyone" | "friends";
  blockedUsers: string[]; // User IDs
  reportedUsers: string[]; // User IDs
  isOnline?: boolean;
}

export interface CommentReply {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userUsername: string;
  text: string;
  timestamp: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userUsername: string;
  text: string;
  timestamp: string;
  replies: CommentReply[];
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorUsername: string;
  content: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  likes: string[]; // User IDs
  comments: Comment[];
  sharesCount: number;
  savedBy: string[]; // User IDs
  timestamp: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  status: "seen" | "unseen";
}

export interface Notification {
  id: string;
  receiverId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  type: "like" | "comment" | "friend_request" | "friend_accept" | "message" | "mention";
  readStatus: boolean;
  timestamp: string;
  postId?: string;
  commentText?: string;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: "pending" | "accepted" | "rejected";
  timestamp: string;
}

export type ViewType =
  | "landing"
  | "feed"
  | "profile"
  | "explore"
  | "messages"
  | "notifications"
  | "settings"
  | "login"
  | "register";

interface AppContextProps {
  currentUser: User | null;
  users: User[];
  posts: Post[];
  messages: Message[];
  notifications: Notification[];
  friendRequests: FriendRequest[];
  currentView: ViewType;
  activeChatUserId: string | null;
  typingUsers: { [userId: string]: boolean };
  searchQuery: string;
  selectedHashtag: string | null;
  isDarkMode: boolean;
  
  // Actions
  setCurrentView: (view: ViewType) => void;
  setActiveChatUserId: (userId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedHashtag: (hashtag: string | null) => void;
  toggleTheme: () => void;
  
  // Auth
  login: (email: string) => boolean;
  registerUser: (name: string, username: string, email: string) => void;
  logout: () => void;
  
  // Post Actions
  createPost: (content: string, mediaUrl?: string, mediaType?: "image" | "video") => void;
  editPost: (postId: string, content: string) => void;
  deletePost: (postId: string) => void;
  likePost: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  addReply: (postId: string, commentId: string, text: string) => void;
  savePost: (postId: string) => void;
  sharePost: (postId: string) => void;
  
  // Friend Actions
  sendFriendRequest: (targetUserId: string) => void;
  acceptFriendRequest: (requestId: string) => void;
  rejectFriendRequest: (requestId: string) => void;
  removeFriend: (friendId: string) => void;
  
  // Messaging
  sendMessage: (receiverId: string, text: string) => void;
  
  // Notifications
  markNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;
  
  // Profile & Settings
  updateProfile: (data: Partial<User>) => void;
  updatePrivacy: (data: { isPrivate: boolean; whoCanRequest: "everyone" | "friends_of_friends"; whoCanViewPosts: "everyone" | "friends" }) => void;
  blockUser: (userId: string) => void;
  reportUser: (userId: string, reason: string) => void;
  
  // AI Helpers
  enhanceCaption: (caption: string, tone: string) => Promise<{ short: string; creative: string; thoughtful: string } | null>;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

// Initial Simulated Peer Users
const MOCK_PEERS: User[] = [
  {
    id: "user_sarah",
    name: "Sarah Jenkins",
    username: "sarah_codes",
    email: "sarah@connectsphere.io",
    avatar: "https://picsum.photos/seed/sarah/150/150",
    coverImage: "https://picsum.photos/seed/sarah_cover/800/300",
    bio: "Senior Product Designer. Building clean spatial user experiences. UI/UX designer, Framer Motion fan, and dark mode advocate. ✨",
    location: "San Francisco, CA",
    website: "https://jenkins.design",
    followers: ["user_marcus", "user_elena"],
    following: ["user_marcus", "user_alex"],
    friends: ["user_marcus"],
    isPrivate: false,
    whoCanRequest: "everyone",
    whoCanViewPosts: "everyone",
    blockedUsers: [],
    reportedUsers: [],
    isOnline: true,
  },
  {
    id: "user_marcus",
    name: "Marcus Chen",
    username: "marcus_dev",
    email: "marcus@connectsphere.io",
    avatar: "https://picsum.photos/seed/marcus/150/150",
    coverImage: "https://picsum.photos/seed/marcus_cover/800/300",
    bio: "TypeScript Full-Stack Developer. Coffee devotee, Next.js optimization nerd, and scaling advocate. Let's engineer something awesome! ⚡",
    location: "Seattle, WA",
    website: "https://chencodes.dev",
    followers: ["user_sarah"],
    following: ["user_sarah", "user_elena"],
    friends: ["user_sarah"],
    isPrivate: false,
    whoCanRequest: "everyone",
    whoCanViewPosts: "everyone",
    blockedUsers: [],
    reportedUsers: [],
    isOnline: true,
  },
  {
    id: "user_elena",
    name: "Elena Rostova",
    username: "elena_art",
    email: "elena@connectsphere.io",
    avatar: "https://picsum.photos/seed/elena/150/150",
    coverImage: "https://picsum.photos/seed/elena_cover/800/300",
    bio: "Creative Director & Digital Artist. Chasing lighting, vibrant colors, and storytelling. Travel photographer. 🏔️📸🎨",
    location: "Prague, Czechia",
    website: "https://elenarostova.art",
    followers: ["user_marcus", "user_alex"],
    following: ["user_sarah"],
    friends: [],
    isPrivate: false,
    whoCanRequest: "everyone",
    whoCanViewPosts: "everyone",
    blockedUsers: [],
    reportedUsers: [],
    isOnline: false,
  },
  {
    id: "user_alex",
    name: "Alex Rivera",
    username: "alex_ventures",
    email: "alex@connectsphere.io",
    avatar: "https://picsum.photos/seed/alex/150/150",
    coverImage: "https://picsum.photos/seed/alex_cover/800/300",
    bio: "Early-stage VC & newsletter writer. Exploring generative AI, productivity, and tech ecosystems. Always down for an espresso chat! ☕📈",
    location: "New York, NY",
    website: "https://alexrivera.substack.com",
    followers: ["user_sarah"],
    following: ["user_elena"],
    friends: [],
    isPrivate: false,
    whoCanRequest: "everyone",
    whoCanViewPosts: "everyone",
    blockedUsers: [],
    reportedUsers: [],
    isOnline: true,
  },
];

// Initial Simulated Feed Posts
const MOCK_POSTS: Post[] = [
  {
    id: "post_1",
    authorId: "user_sarah",
    authorName: "Sarah Jenkins",
    authorAvatar: "https://picsum.photos/seed/sarah/150/150",
    authorUsername: "sarah_codes",
    content: "Just launched the design system structure for our new spatial dashboard. I've been optimizing the typography system to create rhythm through bento layout variations. What do you guys think of this setup? Density or clean space? Let me know! 👇 #uidesign #craftsmanship",
    mediaUrl: "https://picsum.photos/seed/bento/800/450",
    mediaType: "image",
    likes: ["user_marcus", "user_alex"],
    comments: [
      {
        id: "c_1",
        userId: "user_marcus",
        userName: "Marcus Chen",
        userAvatar: "https://picsum.photos/seed/marcus/150/150",
        userUsername: "marcus_dev",
        text: "The bento spacing here is extremely crisp, Sarah. Are those cards auto-sizing based on flex-grid coordinates?",
        timestamp: "2 hours ago",
        replies: [
          {
            id: "r_1",
            userId: "user_sarah",
            userName: "Sarah Jenkins",
            userAvatar: "https://picsum.photos/seed/sarah/150/150",
            userUsername: "sarah_codes",
            text: "Yes, exactly! Custom CSS grid components wrapper with Framer layout shifts.",
            timestamp: "1 hour ago",
          }
        ]
      },
      {
        id: "c_2",
        userId: "user_alex",
        userName: "Alex Rivera",
        userAvatar: "https://picsum.photos/seed/alex/150/150",
        userUsername: "alex_ventures",
        text: "Absolute masterclass in information hierarchy! Very modern aesthetic.",
        timestamp: "45 mins ago",
        replies: []
      }
    ],
    sharesCount: 3,
    savedBy: [],
    timestamp: "3 hours ago",
  },
  {
    id: "post_2",
    authorId: "user_marcus",
    authorName: "Marcus Chen",
    authorAvatar: "https://picsum.photos/seed/marcus/150/150",
    authorUsername: "marcus_dev",
    content: "Type-stripping native TypeScript code in server runs is incredible! Node.js running production-level server.ts files without complex compilation overhead speeds up CI/CD pipelines immensely. Shaved almost 40% build time on our cloud stack. ⚡ #nextjs #webdev",
    likes: ["user_sarah"],
    comments: [],
    sharesCount: 1,
    savedBy: ["user_sarah"],
    timestamp: "5 hours ago",
  },
  {
    id: "post_3",
    authorId: "user_elena",
    authorName: "Elena Rostova",
    authorAvatar: "https://picsum.photos/seed/elena/150/150",
    authorUsername: "elena_art",
    content: "Chasing early morning alpine fog is a spiritual event. Set up the camera at 4:30 AM to catch the low-hanging cloud transition below the ridge. Mother nature does gradient maps better than anyone! 🏔️✨ #photography #mountains #scenery",
    mediaUrl: "https://picsum.photos/seed/alpine/800/500",
    mediaType: "image",
    likes: ["user_sarah", "user_marcus", "user_alex"],
    comments: [],
    sharesCount: 8,
    savedBy: [],
    timestamp: "1 day ago",
  }
];

// Initial Simulated Messages
const MOCK_MESSAGES: Message[] = [
  {
    id: "m_1",
    senderId: "user_sarah",
    receiverId: "currentUser",
    text: "Hey! Did you get a chance to play around with the new spatial workspace mockups I posted?",
    timestamp: "Yesterday, 2:30 PM",
    status: "seen",
  },
  {
    id: "m_2",
    senderId: "currentUser",
    receiverId: "user_sarah",
    text: "Hey Sarah! Yes, I saw them. Absolutely love the responsive grid mechanics. It feels very tactile.",
    timestamp: "Yesterday, 2:35 PM",
    status: "seen",
  },
  {
    id: "m_3",
    senderId: "user_sarah",
    receiverId: "currentUser",
    text: "Thank you! I am thinking about adding smooth keyboard navigation indicators too. Let me know if you run into any performance bottlenecks on your end.",
    timestamp: "Yesterday, 2:38 PM",
    status: "seen",
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_PEERS);
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>("landing");
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<{ [userId: string]: boolean }>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHashtag, setSelectedHashtag] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Load from local storage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("cs_currentUser");
      const savedPeers = localStorage.getItem("cs_users");
      const savedPosts = localStorage.getItem("cs_posts");
      const savedMessages = localStorage.getItem("cs_messages");
      const savedNotifications = localStorage.getItem("cs_notifications");
      const savedRequests = localStorage.getItem("cs_requests");
      const savedTheme = localStorage.getItem("cs_darkMode");

      /* eslint-disable react-hooks/set-state-in-effect */
      if (savedUser) setCurrentUser(JSON.parse(savedUser));
      if (savedPeers) setUsers(JSON.parse(savedPeers));
      if (savedPosts) setPosts(JSON.parse(savedPosts));
      if (savedMessages) setMessages(JSON.parse(savedMessages));
      if (savedNotifications) setNotifications(JSON.parse(savedNotifications));
      if (savedRequests) setFriendRequests(JSON.parse(savedRequests));
      if (savedTheme) setIsDarkMode(savedTheme === "true");
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  // Save to local storage helpers
  const saveState = (key: string, value: any) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, JSON.stringify(value));
    }
  };

  // Auth Operations
  const login = (email: string): boolean => {
    const cleanEmail = email.trim().toLowerCase();
    
    // Simulate user login - find matching peer or create default user
    let user: User;
    const existingPeer = users.find(u => u.email === cleanEmail);

    if (existingPeer) {
      user = existingPeer;
    } else {
      // Use standard default mock login for any generic login
      user = {
        id: "currentUser",
        name: "Dev Coding Agent",
        username: "dev_agent",
        email: cleanEmail,
        avatar: "https://picsum.photos/seed/default_user/150/150",
        coverImage: "https://picsum.photos/seed/default_cover/800/300",
        bio: "Exploring tech, building high-density full-stack modules. 💻💻🚀",
        location: "AI Workspace, Cloud Run",
        website: "https://ai.studio",
        followers: [],
        following: ["user_sarah", "user_marcus"],
        friends: [],
        isPrivate: false,
        whoCanRequest: "everyone",
        whoCanViewPosts: "everyone",
        blockedUsers: [],
        reportedUsers: [],
        isOnline: true,
      };
    }

    setCurrentUser(user);
    saveState("cs_currentUser", user);
    
    // Switch to Home Feed view
    setCurrentView("feed");
    
    // Generate some initial mock notifications on first login
    if (notifications.length === 0) {
      let defaultSenderId = "user_marcus";
      let defaultSenderName = "Marcus Chen";
      let defaultSenderAvatar = "https://picsum.photos/seed/marcus/150/150";

      if (user.id === "user_marcus" || user.id === "user_sarah") {
        defaultSenderId = "user_elena";
        defaultSenderName = "Elena Rostova";
        defaultSenderAvatar = "https://picsum.photos/seed/elena/150/150";
      }

      const initNotifications: Notification[] = [
        {
          id: "not_1",
          receiverId: user.id,
          senderId: defaultSenderId,
          senderName: defaultSenderName,
          senderAvatar: defaultSenderAvatar,
          type: "friend_request",
          readStatus: false,
          timestamp: "10 mins ago"
        }
      ];

      // Add a like notification if the user has posts
      if (user.id === "user_marcus") {
        initNotifications.push({
          id: "not_2",
          receiverId: user.id,
          senderId: "user_sarah",
          senderName: "Sarah Jenkins",
          senderAvatar: "https://picsum.photos/seed/sarah/150/150",
          type: "like",
          readStatus: false,
          timestamp: "1 hour ago",
          postId: "post_2"
        });
      } else if (user.id === "user_sarah") {
        initNotifications.push({
          id: "not_2",
          receiverId: user.id,
          senderId: "user_marcus",
          senderName: "Marcus Chen",
          senderAvatar: "https://picsum.photos/seed/marcus/150/150",
          type: "like",
          readStatus: false,
          timestamp: "1 hour ago",
          postId: "post_1"
        });
      }

      setNotifications(initNotifications);
      saveState("cs_notifications", initNotifications);

      const initRequests: FriendRequest[] = [
        {
          id: `req_${defaultSenderId}`,
          senderId: defaultSenderId,
          receiverId: user.id,
          status: "pending",
          timestamp: "10 mins ago"
        }
      ];
      setFriendRequests(initRequests);
      saveState("cs_requests", initRequests);
    }

    return true;
  };

  const registerUser = (name: string, username: string, email: string) => {
    const formattedUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, "");
    const newUser: User = {
      id: "currentUser",
      name: name.trim(),
      username: formattedUsername,
      email: email.trim().toLowerCase(),
      avatar: `https://picsum.photos/seed/${formattedUsername}/150/150`,
      coverImage: "https://picsum.photos/seed/cover_default/800/300",
      bio: "Joined ConnectSphere! Excited to share ideas with the community. 👋✨",
      location: "",
      website: "",
      followers: [],
      following: [],
      friends: [],
      isPrivate: false,
      whoCanRequest: "everyone",
      whoCanViewPosts: "everyone",
      blockedUsers: [],
      reportedUsers: [],
      isOnline: true,
    };

    setCurrentUser(newUser);
    saveState("cs_currentUser", newUser);
    setCurrentView("feed");
  };

  const logout = () => {
    setCurrentUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("cs_currentUser");
    }
    setCurrentView("landing");
  };

  // Post Actions
  const createPost = (content: string, mediaUrl?: string, mediaType?: "image" | "video") => {
    if (!currentUser) return;

    const newPost: Post = {
      id: `post_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      authorUsername: currentUser.username,
      content,
      mediaUrl,
      mediaType,
      likes: [],
      comments: [],
      sharesCount: 0,
      savedBy: [],
      timestamp: "Just now",
    };

    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    saveState("cs_posts", updatedPosts);

    // Trigger AI Comment Generator to make the post feel dynamic and interactive!
    // Pick a random mock user to comment on this new post after 4 seconds
    setTimeout(async () => {
      const activePeers = users.filter(u => u.id !== currentUser.id);
      if (activePeers.length === 0) return;
      const commenter = activePeers[Math.floor(Math.random() * activePeers.length)];

      try {
        const response = await fetch("/api/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "generate-comment",
            payload: {
              postAuthor: currentUser.name,
              postContent: content,
              commenterName: commenter.name,
              commenterBio: commenter.bio
            }
          })
        });
        const data = await response.json();
        if (data.success && data.comment) {
          const newComment: Comment = {
            id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            userId: commenter.id,
            userName: commenter.name,
            userAvatar: commenter.avatar,
            userUsername: commenter.username,
            text: data.comment,
            timestamp: "Just now",
            replies: []
          };

          setPosts(prevPosts => {
            const freshPosts = prevPosts.map(p => {
              if (p.id === newPost.id) {
                return { ...p, comments: [...p.comments, newComment] };
              }
              return p;
            });
            saveState("cs_posts", freshPosts);
            return freshPosts;
          });

          // Trigger a notification for this generated comment
          const newNotification: Notification = {
            id: `not_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            receiverId: currentUser.id,
            senderId: commenter.id,
            senderName: commenter.name,
            senderAvatar: commenter.avatar,
            type: "comment",
            readStatus: false,
            timestamp: "Just now",
            postId: newPost.id,
            commentText: data.comment
          };

          setNotifications(prevNotifs => {
            const updatedNotifs = [newNotification, ...prevNotifs];
            saveState("cs_notifications", updatedNotifs);
            return updatedNotifs;
          });
        }
      } catch (err) {
        console.error("Failed to generate simulated AI comment:", err);
      }
    }, 4500);
  };

  const editPost = (postId: string, content: string) => {
    const updated = posts.map(p => (p.id === postId ? { ...p, content } : p));
    setPosts(updated);
    saveState("cs_posts", updated);
  };

  const deletePost = (postId: string) => {
    const filtered = posts.filter(p => p.id !== postId);
    setPosts(filtered);
    saveState("cs_posts", filtered);
  };

  const likePost = (postId: string) => {
    if (!currentUser) return;

    let liked = false;
    const updated = posts.map(p => {
      if (p.id === postId) {
        const isLiked = p.likes.includes(currentUser.id);
        const nextLikes = isLiked
          ? p.likes.filter(id => id !== currentUser.id)
          : [...p.likes, currentUser.id];
        
        liked = !isLiked;
        return { ...p, likes: nextLikes };
      }
      return p;
    });

    setPosts(updated);
    saveState("cs_posts", updated);

    // If newly liked and not liking own post, send simulated notification
    const targetPost = posts.find(p => p.id === postId);
    if (liked && targetPost && targetPost.authorId !== currentUser.id) {
      const newNotification: Notification = {
        id: `not_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        receiverId: targetPost.authorId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        type: "like",
        readStatus: false,
        timestamp: "Just now",
        postId: targetPost.id
      };

      setNotifications(prev => {
        const withNotif = [newNotification, ...prev];
        saveState("cs_notifications", withNotif);
        return withNotif;
      });
    }
  };

  const addComment = (postId: string, text: string) => {
    if (!currentUser) return;

    const newComment: Comment = {
      id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      userUsername: currentUser.username,
      text: text.trim(),
      timestamp: "Just now",
      replies: [],
    };

    const updated = posts.map(p => {
      if (p.id === postId) {
        return { ...p, comments: [...p.comments, newComment] };
      }
      return p;
    });

    setPosts(updated);
    saveState("cs_posts", updated);

    // Simulated notify
    const targetPost = posts.find(p => p.id === postId);
    if (targetPost && targetPost.authorId !== currentUser.id) {
      const newNotification: Notification = {
        id: `not_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        receiverId: targetPost.authorId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        type: "comment",
        readStatus: false,
        timestamp: "Just now",
        postId: targetPost.id,
        commentText: text.trim()
      };

      setNotifications(prev => {
        const withNotif = [newNotification, ...prev];
        saveState("cs_notifications", withNotif);
        return withNotif;
      });
    }
  };

  const addReply = (postId: string, commentId: string, text: string) => {
    if (!currentUser) return;

    const newReply: CommentReply = {
      id: `r_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      userUsername: currentUser.username,
      text: text.trim(),
      timestamp: "Just now",
    };

    const updated = posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: p.comments.map(c => {
            if (c.id === commentId) {
              return { ...c, replies: [...c.replies, newReply] };
            }
            return c;
          })
        };
      }
      return p;
    });

    setPosts(updated);
    saveState("cs_posts", updated);
  };

  const savePost = (postId: string) => {
    if (!currentUser) return;

    const updated = posts.map(p => {
      if (p.id === postId) {
        const isSaved = p.savedBy.includes(currentUser.id);
        const nextSaved = isSaved
          ? p.savedBy.filter(id => id !== currentUser.id)
          : [...p.savedBy, currentUser.id];
        return { ...p, savedBy: nextSaved };
      }
      return p;
    });

    setPosts(updated);
    saveState("cs_posts", updated);
  };

  const sharePost = (postId: string) => {
    const updated = posts.map(p => {
      if (p.id === postId) {
        return { ...p, sharesCount: p.sharesCount + 1 };
      }
      return p;
    });
    setPosts(updated);
    saveState("cs_posts", updated);
  };

  // Friendship Actions
  const sendFriendRequest = (targetUserId: string) => {
    if (!currentUser) return;
    if (targetUserId === currentUser.id) return;
    if (currentUser.friends.includes(targetUserId)) return;

    // Check if request already exists
    const requestExists = friendRequests.some(
      r => (r.senderId === currentUser.id && r.receiverId === targetUserId) ||
           (r.senderId === targetUserId && r.receiverId === currentUser.id)
    );
    if (requestExists) return;

    const requestSalt = Math.random().toString(36).substring(2, 9);
    const newRequest: FriendRequest = {
      id: `req_${Date.now()}_${requestSalt}`,
      senderId: currentUser.id,
      receiverId: targetUserId,
      status: "pending",
      timestamp: "Just now",
    };

    const updatedRequests = [...friendRequests, newRequest];
    setFriendRequests(updatedRequests);
    saveState("cs_requests", updatedRequests);

    // Notify peer of request
    const newNotification: Notification = {
      id: `not_${Date.now()}_${requestSalt}`,
      receiverId: targetUserId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      type: "friend_request",
      readStatus: false,
      timestamp: "Just now"
    };

    setNotifications(prev => {
      const nextNotifs = [newNotification, ...prev];
      saveState("cs_notifications", nextNotifs);
      return nextNotifs;
    });

    // Automatically simulate acceptance after 5 seconds to make the app dynamic!
    setTimeout(() => {
      if (typeof window === "undefined") return;

      const savedRequests = localStorage.getItem("cs_requests");
      const currentReqs: FriendRequest[] = savedRequests ? JSON.parse(savedRequests) : [];

      const found = currentReqs.find(r => r.senderId === currentUser.id && r.receiverId === targetUserId && r.status === "pending");
      if (found) {
        // Accept request!
        // 1. Update friend requests
        const updatedRequests = currentReqs.map(r => r.id === found.id ? { ...r, status: "accepted" as const } : r);
        setFriendRequests(updatedRequests);
        saveState("cs_requests", updatedRequests);

        // 2. Add to friends for currentUser
        const savedUser = localStorage.getItem("cs_currentUser");
        if (savedUser) {
          const u: User = JSON.parse(savedUser);
          const updatedUser = { ...u, friends: [...u.friends, targetUserId] };
          setCurrentUser(updatedUser);
          saveState("cs_currentUser", updatedUser);
        }

        // 3. Add to friends for target peer
        const savedPeers = localStorage.getItem("cs_users");
        const currentPeers: User[] = savedPeers ? JSON.parse(savedPeers) : [];
        const updatedPeers = currentPeers.map(peer => {
          if (peer.id === targetUserId) {
            return { ...peer, friends: [...peer.friends, currentUser.id] };
          }
          return peer;
        });
        setUsers(updatedPeers);
        saveState("cs_users", updatedPeers);

        // 4. Add acceptance notification back to currentUser
        const peer = currentPeers.find(u => u.id === targetUserId);
        if (peer) {
          const savedNotifs = localStorage.getItem("cs_notifications");
          const currentNotifs: Notification[] = savedNotifs ? JSON.parse(savedNotifs) : [];

          const acceptSalt = Math.random().toString(36).substring(2, 9);
          const acceptanceNotif: Notification = {
            id: `not_${Date.now()}_${acceptSalt}`,
            receiverId: currentUser.id,
            senderId: peer.id,
            senderName: peer.name,
            senderAvatar: peer.avatar,
            type: "friend_accept",
            readStatus: false,
            timestamp: "Just now"
          };

          const updatedNotifs = [acceptanceNotif, ...currentNotifs];
          setNotifications(updatedNotifs);
          saveState("cs_notifications", updatedNotifs);
        }
      }
    }, 5500);
  };

  const acceptFriendRequest = (requestId: string) => {
    if (!currentUser) return;

    const request = friendRequests.find(r => r.id === requestId);
    if (!request) return;

    // Update Request
    const updatedReqs = friendRequests.map(r => (r.id === requestId ? { ...r, status: "accepted" as const } : r));
    setFriendRequests(updatedReqs);
    saveState("cs_requests", updatedReqs);

    // Update friendships
    const peerId = request.senderId;
    const updatedUser = { ...currentUser, friends: [...currentUser.friends, peerId] };
    setCurrentUser(updatedUser);
    saveState("cs_currentUser", updatedUser);

    const updatedPeers = users.map(u => (u.id === peerId ? { ...u, friends: [...u.friends, currentUser.id] } : u));
    setUsers(updatedPeers);
    saveState("cs_users", updatedPeers);

    // Remove the friend request notification to keep clean inbox
    setNotifications(prev => {
      const nextNotifs = prev.filter(n => !(n.senderId === peerId && n.type === "friend_request"));
      saveState("cs_notifications", nextNotifs);
      return nextNotifs;
    });
  };

  const rejectFriendRequest = (requestId: string) => {
    const updatedReqs = friendRequests.map(r => (r.id === requestId ? { ...r, status: "rejected" as const } : r));
    setFriendRequests(updatedReqs);
    saveState("cs_requests", updatedReqs);

    const request = friendRequests.find(r => r.id === requestId);
    if (request) {
      setNotifications(prev => {
        const nextNotifs = prev.filter(n => !(n.senderId === request.senderId && n.type === "friend_request"));
        saveState("cs_notifications", nextNotifs);
        return nextNotifs;
      });
    }
  };

  const removeFriend = (friendId: string) => {
    if (!currentUser) return;

    const updatedUser = { ...currentUser, friends: currentUser.friends.filter(id => id !== friendId) };
    setCurrentUser(updatedUser);
    saveState("cs_currentUser", updatedUser);

    const updatedPeers = users.map(u => (u.id === friendId ? { ...u, friends: u.friends.filter(id => id !== currentUser.id) } : u));
    setUsers(updatedPeers);
    saveState("cs_users", updatedPeers);
  };

  // Messaging Functions
  const sendMessage = (receiverId: string, text: string) => {
    if (!currentUser) return;

    const newMsg: Message = {
      id: `m_${Date.now()}`,
      senderId: "currentUser",
      receiverId,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "seen",
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    saveState("cs_messages", updatedMessages);

    // Simulate real-time chat replying via server-side Gemini API
    const targetPeer = users.find(u => u.id === receiverId);
    if (!targetPeer) return;

    // Set peer status to typing
    setTimeout(() => {
      setTypingUsers(prev => ({ ...prev, [receiverId]: true }));
    }, 800);

    // Calculate dynamic delay based on typing length simulation
    setTimeout(async () => {
      try {
        // Collect local history between currentUser and this targetPeer
        const threadHistory = updatedMessages
          .filter(m => (m.senderId === "currentUser" && m.receiverId === receiverId) || (m.senderId === receiverId && m.receiverId === "currentUser"))
          .slice(-6) // Take last 6 messages as context
          .map(m => ({
            sender: m.senderId === "currentUser" ? "me" : "peer",
            text: m.text
          }));

        const response = await fetch("/api/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "chat-reply",
            payload: {
              history: threadHistory,
              friendName: targetPeer.name,
              friendBio: targetPeer.bio
            }
          })
        });

        const data = await response.json();
        
        // Disable typing indicator
        setTypingUsers(prev => ({ ...prev, [receiverId]: false }));

        if (data.success && data.reply) {
          const aiReply: Message = {
            id: `m_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            senderId: receiverId,
            receiverId: "currentUser",
            text: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: activeChatUserId === receiverId ? "seen" : "unseen",
          };

          setMessages(prevMsgs => {
            const nextMsgs = [...prevMsgs, aiReply];
            saveState("cs_messages", nextMsgs);
            return nextMsgs;
          });

          // Trigger a notification if the chat isn't currently open!
          if (activeChatUserId !== receiverId) {
            const msgNotification: Notification = {
              id: `not_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
              receiverId: currentUser.id,
              senderId: targetPeer.id,
              senderName: targetPeer.name,
              senderAvatar: targetPeer.avatar,
              type: "message",
              readStatus: false,
              timestamp: "Just now",
              commentText: data.reply // Put reply text here for notification display
            };

            setNotifications(prev => {
              const updatedNotifs = [msgNotification, ...prev];
              saveState("cs_notifications", updatedNotifs);
              return updatedNotifs;
            });
          }
        }
      } catch (err) {
        console.error("AI chat reply generation failed:", err);
        setTypingUsers(prev => ({ ...prev, [receiverId]: false }));
      }
    }, 2800);
  };

  // Notifications Operations
  const markNotificationsAsRead = () => {
    const updated = notifications.map(n => ({ ...n, readStatus: true }));
    setNotifications(updated);
    saveState("cs_notifications", updated);
  };

  const deleteNotification = (id: string) => {
    const filtered = notifications.filter(n => n.id !== id);
    setNotifications(filtered);
    saveState("cs_notifications", filtered);
  };

  // Profile and Settings Operations
  const updateProfile = (data: Partial<User>) => {
    if (!currentUser) return;

    const updatedUser = { ...currentUser, ...data };
    setCurrentUser(updatedUser);
    saveState("cs_currentUser", updatedUser);

    // Also sync back to users list if cached there
    const updatedPeers = users.map(u => (u.id === currentUser.id ? { ...u, ...data } : u));
    setUsers(updatedPeers);
    saveState("cs_users", updatedPeers);
  };

  const updatePrivacy = (data: { isPrivate: boolean; whoCanRequest: "everyone" | "friends_of_friends"; whoCanViewPosts: "everyone" | "friends" }) => {
    if (!currentUser) return;

    const updatedUser = { ...currentUser, ...data };
    setCurrentUser(updatedUser);
    saveState("cs_currentUser", updatedUser);
  };

  const blockUser = (userId: string) => {
    if (!currentUser) return;

    const isBlocked = currentUser.blockedUsers.includes(userId);
    const nextBlocked = isBlocked
      ? currentUser.blockedUsers.filter(id => id !== userId)
      : [...currentUser.blockedUsers, userId];

    const updatedUser = { ...currentUser, blockedUsers: nextBlocked };
    setCurrentUser(updatedUser);
    saveState("cs_currentUser", updatedUser);
  };

  const reportUser = (userId: string, reason: string) => {
    if (!currentUser) return;

    const alreadyReported = currentUser.reportedUsers.includes(userId);
    if (alreadyReported) return;

    const nextReported = [...currentUser.reportedUsers, userId];
    const updatedUser = { ...currentUser, reportedUsers: nextReported };
    setCurrentUser(updatedUser);
    saveState("cs_currentUser", updatedUser);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (typeof window !== "undefined") {
      localStorage.setItem("cs_darkMode", (!isDarkMode).toString());
    }
  };

  // AI helper: Enhance Caption
  const enhanceCaption = async (caption: string, tone: string) => {
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enhance-caption",
          payload: { caption, tone }
        })
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (err) {
      console.error("Caption enhancement failed:", err);
      return null;
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        posts,
        messages,
        notifications,
        friendRequests,
        currentView,
        activeChatUserId,
        typingUsers,
        searchQuery,
        selectedHashtag,
        isDarkMode,
        setCurrentView,
        setActiveChatUserId,
        setSearchQuery,
        setSelectedHashtag,
        toggleTheme,
        login,
        registerUser,
        logout,
        createPost,
        editPost,
        deletePost,
        likePost,
        addComment,
        addReply,
        savePost,
        sharePost,
        sendFriendRequest,
        acceptFriendRequest,
        rejectFriendRequest,
        removeFriend,
        sendMessage,
        markNotificationsAsRead,
        deleteNotification,
        updateProfile,
        updatePrivacy,
        blockUser,
        reportUser,
        enhanceCaption,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
