/* ========= Storage helpers ========= */
const LS_KEY = "blogPosts_v1";

function getPosts() {
  const raw = localStorage.getItem(LS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function savePosts(posts) {
  localStorage.setItem(LS_KEY, JSON.stringify(posts));
}
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function slugify(s) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/* ========= Seed demo content once ========= */
(function seedIfEmpty(){
  if (getPosts().length) return;
  const demo = [
    {
      id: uid(),
      slug: "getting-started-with-javascript",
      title: "Getting Started with JavaScript",
      author: "Ria",
      cover: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1200&auto=format&fit=crop",
      content: "JavaScript lets you add interactivity to websites. In this post, we cover variables, functions, and events so you can start building today...",
      createdAt: new Date().toISOString()
    },
    {
      id: uid(),
      slug: "css-layouts-grid-vs-flexbox",
      title: "CSS Layouts: Grid vs. Flexbox",
      author: "Ria",
      cover: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop",
      content: "Both Grid and Flexbox are powerful layout systems. Grid excels at two-dimensional layouts; Flexbox is great for one-dimensional flows...",
      createdAt: new Date().toISOString()
    }
  ];
  savePosts(demo);
})();

/* ========= Utilities ========= */
function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString();
  } catch { return ""; }
}
function excerpt(text, n=120) {
  if (!text) return "";
  return text.length > n ? text.slice(0, n).trim() + "..." : text;
}
function getParam(name) {
  return new URLSearchParams(location.search).get(name);
}

/* ========= Home page ========= */
function renderHome() {
  const grid = document.getElementById("postsGrid");
  if (!grid) return;

  const posts = getPosts().sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt));
  grid.innerHTML = "";

  posts.forEach(p => {
    const card = document.createElement("article");
    card.className = "post";
    card.innerHTML = `
      <a href="post.html?id=${encodeURIComponent(p.id)}">
        <img src="${p.cover || 'https://picsum.photos/600/400?blur=2'}" alt="">
      </a>
      <div class="content">
        <div class="meta">${formatDate(p.createdAt)} • ${p.author || "Anonymous"}</div>
        <div class="title"><a href="post.html?id=${encodeURIComponent(p.id)}">${p.title}</a></div>
        <p>${excerpt(p.content, 140)}</p>
        <div style="margin-top:8px">
          <a class="btn outline" href="post.html?id=${encodeURIComponent(p.id)}">Read More</a>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  if (!posts.length) {
    grid.innerHTML = `<div class="card">No posts yet. Go to <a href="admin.html">Admin</a> and create one.</div>`;
  }
}

/* ========= Single post page ========= */
function renderPostPage() {
  const wrap = document.getElementById("postView");
  if (!wrap) return;
  const id = getParam("id");
  const post = getPosts().find(p => p.id === id);

  if (!post) {
    wrap.innerHTML = `<p>Post not found. <a href="index.html">Go back</a></p>`;
    return;
  }

  wrap.innerHTML = `
    ${post.cover ? `<img src="${post.cover}" alt="" style="width:100%;max-height:360px;object-fit:cover;border-radius:10px;margin-bottom:12px;background:#0b1022">` : ""}
    <h1 style="margin-bottom:6px">${post.title}</h1>
    <div class="meta" style="color:#94a3b8">${formatDate(post.createdAt)} • ${post.author || "Anonymous"}</div>
    <div style="margin-top:12px; white-space:pre-wrap; line-height:1.6">${post.content}</div>
  `;
}

/* ========= Admin list ========= */
function renderAdminList() {
  const list = document.getElementById("adminList");
  if (!list) return;

  const posts = getPosts().sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt));
  if (!posts.length) {
    list.innerHTML = `<div class="card">No posts yet. <a class="btn" href="editor.html">Create your first post</a></div>`;
    return;
  }

  list.innerHTML = posts.map(p => `
    <div class="card" style="margin-bottom:10px">
      <div class="row">
        <div>
          <strong>${p.title}</strong><br/>
          <span class="meta">${formatDate(p.createdAt)} • ${p.author || "Anonymous"}</span>
        </div>
        <div style="display:flex; gap:8px">
          <a class="btn outline" href="post.html?id=${encodeURIComponent(p.id)}">View</a>
          <a class="btn" href="editor.html?id=${encodeURIComponent(p.id)}">Edit</a>
          <button class="btn danger" onclick="deletePost('${p.id}')">Delete</button>
        </div>
      </div>
    </div>
  `).join("");
}

/* ========= Editor (create/edit) ========= */
function handleEditor() {
  const form = document.getElementById("postForm");
  if (!form) return;

  const idField = document.getElementById("postId");
  const title = document.getElementById("title");
  const author = document.getElementById("author");
  const cover = document.getElementById("cover");
  const content = document.getElementById("content");

  // If editing, populate fields
  const editId = getParam("id");
  if (editId) {
    const post = getPosts().find(p => p.id === editId);
    if (post) {
      idField.value = post.id;
      title.value = post.title;
      author.value = post.author || "";
      cover.value = post.cover || "";
      content.value = post.content || "";
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const posts = getPosts();

    if (idField.value) {
      // update
      const idx = posts.findIndex(p => p.id === idField.value);
      if (idx >= 0) {
        posts[idx] = {
          ...posts[idx],
          title: title.value.trim(),
          author: author.value.trim(),
          cover: cover.value.trim(),
          content: content.value.trim(),
        };
      }
    } else {
      // create new
      const id = uid();
      posts.push({
        id,
        slug: slugify(title.value) || id,
        title: title.value.trim(),
        author: author.value.trim(),
        cover: cover.value.trim(),
        content: content.value.trim(),
        createdAt: new Date().toISOString()
      });
    }

    savePosts(posts);
    location.href = "admin.html";
  });
}

/* ========= Delete ========= */
function deletePost(id) {
  if (!confirm("Delete this post?")) return;
  const posts = getPosts().filter(p => p.id !== id);
  savePosts(posts);
  // Refresh the current view if on admin page
  if (location.pathname.endsWith("admin.html")) renderAdminList();
  // If you delete from elsewhere, just go to admin
}
