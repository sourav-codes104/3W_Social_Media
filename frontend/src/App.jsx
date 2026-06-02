import React, { useEffect, useMemo, useState } from "react";
import { Heart, ImagePlus, LogOut, MessageCircle, Send, Sparkles } from "lucide-react";
import { apiRequest } from "./api";

let savedUser = null;
try {
  const raw = localStorage.getItem("threew_user");
  savedUser = raw ? JSON.parse(raw) : null;
} catch (e) {
  console.warn("Failed to parse threew_user from localStorage, clearing it.", e);
  localStorage.removeItem("threew_user");
  savedUser = null;
}

export default function App() {
  const [user, setUser] = useState(savedUser);
  const [authMode, setAuthMode] = useState("login");
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [authForm, setAuthForm] = useState({ username: "", email: "", password: "" });
  const [postForm, setPostForm] = useState({ caption: "", image: "" });
  const [activeTab, setActiveTab] = useState("all");
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const firstName = useMemo(() => user?.username?.split(" ")[0] || "there", [user]);

  useEffect(() => {
    if (user) {
      loadPosts();
    }
  }, [user]);

  async function loadPosts() {
    try {
      const data = await apiRequest("/posts");
      setPosts(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleAuth(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const path = authMode === "login" ? "/auth/login" : "/auth/signup";
      const data = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify(authForm)
      });

      localStorage.setItem("threew_token", data.token);
      localStorage.setItem("threew_user", JSON.stringify(data.user));
      setUser(data.user);
      setAuthForm({ username: "", email: "", password: "" });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function createPost(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const newPost = await apiRequest("/posts", {
        method: "POST",
        body: JSON.stringify(postForm)
      });

      setPosts((currentPosts) => [newPost, ...currentPosts]);
      setPostForm({ caption: "", image: "" });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function likePost(postId) {
    try {
      const updatedPost = await apiRequest(`/posts/${postId}/like`, { method: "POST" });
      setPosts((currentPosts) =>
        currentPosts.map((post) => (post.id === postId ? updatedPost : post))
      );
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function addComment(event, postId) {
    event.preventDefault();
    const text = (comments[postId] || "").trim();

    if (!text) {
      return;
    }

    try {
      const updatedPost = await apiRequest(`/posts/${postId}/comments`, {
        method: "POST",
        body: JSON.stringify({ text })
      });

      setPosts((currentPosts) =>
        currentPosts.map((post) => (post.id === postId ? updatedPost : post))
      );
      setComments((currentComments) => ({ ...currentComments, [postId]: "" }));
    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleImageUpload(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPostForm((currentForm) => ({ ...currentForm, image: reader.result }));
    };
    reader.readAsDataURL(file);
  }

  function logout() {
    localStorage.removeItem("threew_token");
    localStorage.removeItem("threew_user");
    setUser(null);
    setPosts([]);
  }

  if (!user) {
    return (
      <main className="auth-shell">
        <section className="auth-panel mobile-auth">
          <div className="auth-header">
            <div className="brand-mark">
              <Sparkles size={22} />
            </div>
            <div>
              <h1>Login/Register</h1>
              <p>Ready to play and earn?</p>
            </div>
          </div>

          <div className="auth-action-group">
            <button type="button" className="google-button">
              <span className="google-mark">G</span>
              SIGN IN WITH GOOGLE
            </button>
            <button type="button" className="email-button" onClick={() => { setShowEmailForm(true); setAuthMode("login"); }}>
              EMAIL
            </button>
          </div>

          <div className="or-divider">
            <span>Or</span>
          </div>

          {showEmailForm ? (
            <form onSubmit={handleAuth} className="auth-form">
              <div className="mode-switch">
                <button className={authMode === "login" ? "active" : ""} onClick={() => setAuthMode("login")}>
                  Login
                </button>
                <button className={authMode === "signup" ? "active" : ""} onClick={() => setAuthMode("signup")}> 
                  Register
                </button>
              </div>
              {authMode === "signup" && (
                <label>
                  Username
                  <input
                    value={authForm.username}
                    onChange={(event) => setAuthForm({ ...authForm, username: event.target.value })}
                    placeholder="Your display name"
                  />
                </label>
              )}
              <label>
                Email
                <input
                  type="email"
                  value={authForm.email}
                  onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={authForm.password}
                  onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                  placeholder="At least 6 characters"
                />
              </label>
              {message && <p className="message">{message}</p>}
              <button className="primary-button" disabled={loading}>
                {loading ? "Please wait..." : authMode === "login" ? "Login" : "Create account"}
              </button>
            </form>
          ) : (
            <p className="auth-hint">Use email to log in or register if you don't have an account yet.</p>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-row">
            <div className="brand-mark">
              <Sparkles size={20} />
            </div>
            <strong>3W Social</strong>
          </div>
          <p className="welcome">Welcome, {firstName}</p>
        </div>
        <button className="icon-button" onClick={logout} title="Logout">
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <section className="feed-column">
        <div className="create-panel">
          <div className="create-header">
            <h2>Create Post</h2>
            <div className="tabs">
              <button className={activeTab === "all" ? "active" : ""} onClick={() => setActiveTab("all")}>All Posts</button>
              <button className={activeTab === "promotions" ? "active" : ""} onClick={() => setActiveTab("promotions")}>Promotions</button>
            </div>
          </div>

          <form className="composer" onSubmit={createPost}>
            <textarea
              value={postForm.caption}
              onChange={(event) => setPostForm({ ...postForm, caption: event.target.value })}
              placeholder="What's on your mind?"
            />
            {postForm.image && <img className="image-preview" src={postForm.image} alt="Selected post" />}
            <div className="composer-toolbar">
              <button type="button" className="toolbar-button">📷</button>
              <button type="button" className="toolbar-button">😊</button>
              <button type="button" className="toolbar-button">≡</button>
              <button type="button" className="promote-button">Promote</button>
            </div>
            <div className="composer-actions">
              <label className="upload-button" title="Add image">
                <ImagePlus size={18} />
                Add Image
                <input type="file" accept="image/*" onChange={handleImageUpload} />
              </label>
              <button className="primary-button small" disabled={loading}>
                <Send size={16} />
                Post
              </button>
            </div>
            {message && <p className="message">{message}</p>}
          </form>
        </div>

        <div className="feed-list">
          {posts.map((post) => (
            <article className="post-card" key={post.id}>
              <div className="post-header">
                <div className="avatar">{post.username.charAt(0).toUpperCase()}</div>
                <div>
                  <strong>{post.username}</strong>
                  <span>{new Date(post.createdAt).toLocaleString()}</span>
                </div>
                <button className="follow-button">Follow</button>
              </div>
              {(post.caption || post.text) && <p className="post-text">{post.caption || post.text}</p>}
              {post.image && <img className="post-image" src={post.image} alt={`${post.username}'s post`} />}
              <div className="post-stats">
                <span>{post.likesCount} likes</span>
                <span>{post.commentsCount} comments</span>
              </div>
              <div className="post-actions">
                <button
                  className={post.likedByCurrentUser ? "liked" : ""}
                  onClick={() => likePost(post.id)}
                  title="Like post"
                >
                  <Heart size={17} fill={post.likedByCurrentUser ? "currentColor" : "none"} />
                  Like
                </button>
                <span className="liked-by">
                  {post.likes.map((like) => like.username).join(", ")}
                </span>
              </div>
              <div className="comments">
                {post.comments.slice(-3).map((comment) => (
                  <p key={comment._id}>
                    <strong>{comment.username}</strong> {comment.text}
                  </p>
                ))}
              </div>
              <form className="comment-form" onSubmit={(event) => addComment(event, post.id)}>
                <MessageCircle size={17} />
                <input
                  value={comments[post.id] || ""}
                  onChange={(event) => setComments({ ...comments, [post.id]: event.target.value })}
                  placeholder="Write a comment"
                />
                <button title="Send comment">
                  <Send size={16} />
                </button>
              </form>
            </article>
          ))}
        </div>

        <footer className="bottom-nav">
          <button className="nav-item active">Account Access</button>
          <button className="nav-item">Social</button>
        </footer>
      </section>
    </main>
  );
}
