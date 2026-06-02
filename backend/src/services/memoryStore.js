const users = [];
const posts = [];

function createId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export const memoryUsers = {
  async findByEmail(email) {
    return users.find((user) => user.email === email) || null;
  },

  async findById(id) {
    return users.find((user) => user._id === id) || null;
  },

  async create({ username, email, passwordHash }) {
    const now = new Date().toISOString();
    const user = {
      _id: createId("user"),
      username,
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now
    };

    users.push(user);
    return user;
  }
};

export const memoryPosts = {
  async list() {
    return [...posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 50);
  },

  async create({ author, username, caption, text, image }) {
    const now = new Date().toISOString();
    const post = {
      _id: createId("post"),
      author,
      username,
      caption: caption || text || "",
      text: text || caption || "",
      image,
      likes: [],
      comments: [],
      createdAt: now,
      updatedAt: now
    };

    posts.push(post);
    return post;
  },

  async findById(id) {
    return posts.find((post) => post._id === id) || null;
  },

  async save(post) {
    post.updatedAt = new Date().toISOString();
    return post;
  }
};
