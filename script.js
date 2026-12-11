// LeNeRoo Pet - Firebase Authentication, Firestore va Storage
// 1) Dien firebaseConfig cua ban tu Firebase Console vao ben duoi.
// 2) Tao tai khoan Admin truoc, lay UID va dan vao ADMIN_UID.
// 3) Dan cung UID vao dong ADMIN_UID trong firestore.rules va storage.rules.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot,
  orderBy, query, serverTimestamp, runTransaction
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getStorage, ref, uploadBytes, getDownloadURL, deleteObject
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

// THAY CAC GIA TRI MAU BANG firebaseConfig TRONG PROJECT FIREBASE CUA BAN.
const firebaseConfig = {
    apiKey: "AIzaSyDdlZ_mO-a4z_2Wnp6DbYdflyVK6r9O3IY",
    authDomain: "lereroo-pet.firebaseapp.com",
    projectId: "lereroo-pet",
    storageBucket: "lereroo-pet.firebasestorage.app",
    messagingSenderId: "179132816947",
    appId: "1:179132816947:web:520037d3961a5899e90d46",
    measurementId: "G-W3N5B8K26W"
  };
const CLOUD_NAME = "u4nd7tcq";
const UPLOAD_PRESET = "leneroo-pet";
// Chi mot tai khoan Admin: dan UID tai khoan Admin vao day sau khi tao tai khoan.
const ADMIN_UID = "H5nZDIbibFfPJuLArJHbd1BVZN03";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Menu responsive
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => navLinks.classList.remove('open')));
}

// DOM
const authPanel = document.getElementById('authPanel');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showLogin = document.getElementById('showLogin');
const showRegister = document.getElementById('showRegister');
const authMessage = document.getElementById('authMessage');
const userBar = document.getElementById('userBar');
const welcomeUser = document.getElementById('welcomeUser');
const roleLabel = document.getElementById('roleLabel');
const logoutButton = document.getElementById('logoutButton');
const uploadPanel = document.getElementById('uploadPanel');
const imageInput = document.getElementById('petImageInput');
const photoNote = document.getElementById('photoNote');
const uploadButton = document.getElementById('uploadButton');
const uploadMessage = document.getElementById('uploadMessage');
const gallery = document.getElementById('gallery');
const photoCount = document.getElementById('photoCount');

let currentUser = null;
let unsubscribePosts = null;
let postsCache = [];
let commentListeners = [];
let likeListeners = [];
const commentDrafts = new Map();
const expandedComments = new Set();

function setMessage(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle('error', isError);
}

function showAuthMode(mode) {
    const isLogin = mode === 'login';

    loginForm?.classList.toggle('hidden', !isLogin);
    registerForm?.classList.toggle('hidden', isLogin);

    showLogin?.classList.toggle('active', isLogin);
    showRegister?.classList.toggle('active', !isLogin);

    setMessage(authMessage, '');
}

showLogin?.addEventListener('click', () => showAuthMode('login'));
showRegister?.addEventListener('click', () => showAuthMode('register'));
document.getElementById('forgotPassword')?.addEventListener('click', async () => {
    const email = document.getElementById('loginEmail').value.trim();

    if (!email) {
        alert('Vui lòng nhập email!');
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);
        alert('Hãy kiểm tra Gmail để đặt mật khẩu mới!');
    } catch (error) {
        alert(error.message);
    }
});
function readableAuthError(error) {
  const messages = {
    'auth/email-already-in-use': 'Email này đã được đăng ký.',
    'auth/invalid-email': 'Địa chỉ email không hợp lệ.',
    'auth/weak-password': 'Mật khẩu cần có ít nhất 6 ký tự.',
    'auth/invalid-credential': 'Email hoặc mật khẩu không chính xác.',
    'auth/user-not-found': 'Không tìm thấy tài khoản.',
    'auth/wrong-password': 'Mật khẩu không chính xác.',
    'auth/too-many-requests': 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau.',
    'auth/operation-not-allowed': 'Email/Mật khẩu chưa được bật trong Firebase Authentication.'
  };
  return messages[error.code] || `Có lỗi xảy ra: ${error.message}`;
}

registerForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim();
  const password = document.getElementById('registerPassword').value;
  try {
    setMessage(authMessage, 'Đang tạo tài khoản...');
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    setMessage(authMessage, 'Tạo tài khoản thành công!');
    registerForm.reset();
  } catch (error) {
    setMessage(authMessage, readableAuthError(error), true);
  }
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  try {
    setMessage(authMessage, 'Đang đăng nhập...');
    await signInWithEmailAndPassword(auth, email, password);
    loginForm.reset();
    setMessage(authMessage, 'Đăng nhập thành công!');
  } catch (error) {
    setMessage(authMessage, readableAuthError(error), true);
  }
});

document.getElementById('googleLogin')?.addEventListener('click', async () => {
    try {
        const provider = new GoogleAuthProvider();

        provider.setCustomParameters({
            prompt: 'select_account'
        });

        await signInWithPopup(auth, provider);

    } catch (error) {
        setMessage(authMessage, error.message, true);
    }
});
document.getElementById('logoutButton')?.addEventListener('click', async () => {
    try {
        await signOut(auth);
        showAuthMode('login');
    } catch (error) {
        alert('Không thể đăng xuất: ' + error.message);
    }
});

function escapeText(value) {
  // Noi dung duoc gan bang textContent, khong chen HTML tu nguoi dung.
  return String(value ?? '');
}

function renderPosts(posts) {
  likeListeners.forEach(stop => stop());
  likeListeners = [];
  commentListeners.forEach(stop => stop());
  commentListeners = [];
  gallery.replaceChildren();
  photoCount.textContent = `${posts.length} hình ảnh`;
  if (!posts.length) {
    const empty = document.createElement('p');
    empty.className = 'gallery-empty';
    empty.textContent = 'Chưa có ảnh nào. Hãy là người đầu tiên chia sẻ khoảnh khắc đáng yêu nhé!';
    gallery.appendChild(empty);
    return;
  }

  posts.forEach(post => {
    const figure = document.createElement('figure');
    figure.className = 'gallery-item';
    const img = document.createElement('img');
    img.src = post.imageUrl;
    img.alt = 'Ảnh thú cưng được chia sẻ';
    img.loading = 'lazy';
    const caption = document.createElement('figcaption');
    caption.textContent = escapeText(post.note) || 'Một người bạn đáng yêu ♡';
    const meta = document.createElement('div');
    meta.className = 'post-meta';
    const author = document.createElement('span');
    author.textContent = `Đăng bởi ${escapeText(post.ownerName || 'Thành viên')}`;
    meta.appendChild(author);
    figure.append(img, caption, meta);

    const isAdmin = currentUser && currentUser.uid === ADMIN_UID && ADMIN_UID !== 'PASTE_ADMIN_UID_HERE';
    const isOwner = currentUser && currentUser.uid === post.ownerUid;
    if (isAdmin || isOwner) {
      const removeButton = document.createElement('button');
      removeButton.type = 'button';
      removeButton.className = 'delete-photo';
      removeButton.textContent = isAdmin && !isOwner ? '🗑 Xóa bài (Admin)' : '🗑 Xóa bài của tôi';
      removeButton.addEventListener('click', () => removePost(post));
      figure.appendChild(removeButton);
    }
    figure.appendChild(createLikes(post));
    figure.appendChild(createComments(post));
    gallery.appendChild(figure);
  });
}

function createLikes(post) {
  const panel = document.createElement('div');
  panel.className = 'like-panel';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'like-button';
  button.textContent = '♡ Thích';
  button.setAttribute('aria-pressed', 'false');
  button.disabled = true;
  const count = document.createElement('button');
  count.type = 'button';
  count.className = 'like-count like-count-button';
  count.setAttribute('aria-expanded', 'false');
  count.setAttribute('aria-live', 'polite');
  count.textContent = 'Đang tải...';
  const list = document.createElement('div');
  list.className = 'like-names';
  list.hidden = true;
  count.addEventListener('click', () => {
    list.hidden = !list.hidden;
    count.setAttribute('aria-expanded', String(!list.hidden));
  });
  panel.append(button, count, list);
  const likes = collection(db, 'posts', post.id, 'likes');
  let busy = false;
  let ready = false;
  const stop = onSnapshot(likes, snapshot => {
    const liked = !!currentUser && snapshot.docs.some(item => item.id === currentUser.uid);
    button.classList.toggle('liked', liked);
    button.setAttribute('aria-pressed', String(liked));
    button.textContent = liked ? '♥ Đã thích' : '♡ Thích';
    count.textContent = `${snapshot.size} lượt thích`;
    list.replaceChildren();
    const heading = document.createElement('strong');
    heading.textContent = 'Những người đã thích';
    list.appendChild(heading);
    if (snapshot.empty) {
      const row = document.createElement('p');
      row.textContent = 'Chưa có lượt thích nào.';
      list.appendChild(row);
    }
    snapshot.forEach(item => {
      const row = document.createElement('p');
      const name = item.data().ownerName || (item.id === currentUser?.uid ? currentUser.displayName || 'Bạn' : 'Thành viên (chưa có tên)');
      row.textContent = '♥ ' + name;
      list.appendChild(row);
    });
    ready = true;
    button.disabled = busy;
  }, error => {
    ready = false;
    button.disabled = true;
    count.textContent = 'Không tải được lượt thích';
    list.textContent = 'Không tải được danh sách.';
    console.error(error);
  });
  likeListeners.push(stop);
  button.addEventListener('click', async () => {
    if (!currentUser) { alert('Vui lòng đăng nhập để thích bài viết.'); return; }
    if (busy || !ready) return;
    busy = true;
    button.disabled = true;
    const likeRef = doc(likes, currentUser.uid);
    const ownerName = (currentUser.displayName || 'Thành viên').slice(0, 100);
    try {
      await runTransaction(db, async transaction => {
        const existing = await transaction.get(likeRef);
        if (existing.exists()) transaction.delete(likeRef);
        else transaction.set(likeRef, { createdAt: serverTimestamp(), ownerName });
      });
    } catch (error) {
      alert('Không thể cập nhật lượt thích: ' + error.message);
    } finally {
      busy = false;
      button.disabled = !ready;
    }
  });
  return panel;
}

function createComments(post) {
  const panel = document.createElement('section');
  panel.className = 'comments-panel';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'comment-toggle';
  toggle.textContent = '💬 Bình luận (đang tải...)';
  const body = document.createElement('div');
  body.hidden = true;
  const list = document.createElement('div');
  list.className = 'comment-list';
  const status = document.createElement('p');
  status.className = 'comment-status';
  status.setAttribute('role', 'status');
  const comments = collection(db, 'posts', post.id, 'comments');
  let stop = null;
  function open() {
    body.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    expandedComments.add(post.id);
  }
  function listenComments() {
    if (stop) return;
    list.textContent = 'Đang tải bình luận...';
    stop = onSnapshot(query(comments, orderBy('createdAt', 'asc')), snapshot => {
      list.replaceChildren();
      toggle.textContent = `💬 Bình luận (${snapshot.size})`;
      if (snapshot.empty) list.textContent = 'Chưa có bình luận nào.';
      snapshot.forEach(item => {
        const c = item.data();
        const row = document.createElement('div');
        row.className = 'comment-item';
        const name = document.createElement('strong');
        name.textContent = c.ownerName || 'Thành viên';
        const text = document.createElement('p');
        text.textContent = c.text;
        const time = document.createElement('small');
        time.textContent = c.createdAt?.toDate().toLocaleString('vi-VN') || 'Đang gửi...';
        row.append(name, text, time);
        if (currentUser && (currentUser.uid === ADMIN_UID || currentUser.uid === c.ownerUid)) {
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'comment-delete';
          del.textContent = 'Xóa';
          del.addEventListener('click', async () => {
            if (!confirm('Bạn muốn xóa bình luận này?')) return;
            try { await deleteDoc(item.ref); }
            catch (error) { status.textContent = 'Không thể xóa: ' + error.message; }
          });
          row.appendChild(del);
        }
        list.appendChild(row);
      });
    }, error => {
      toggle.textContent = '💬 Bình luận (không tải được)';
      list.textContent = 'Không tải được bình luận: ' + error.message;
    });
    commentListeners.push(stop);
  }
  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => {
    if (body.hidden) open();
    else {
      body.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      expandedComments.delete(post.id);
    }
  });
  body.appendChild(list);
  if (currentUser) {
    const form = document.createElement('form');
    form.className = 'comment-form';
    const input = document.createElement('textarea');
    input.placeholder = 'Viết bình luận...';
    input.setAttribute('aria-label', 'Nội dung bình luận');
    input.maxLength = 300;
    input.required = true;
    input.rows = 2;
    const draftKey = currentUser.uid + ':' + post.id;
    input.value = commentDrafts.get(draftKey) || '';
    input.addEventListener('input', () => commentDrafts.set(draftKey, input.value));
    const send = document.createElement('button');
    send.type = 'submit';
    send.textContent = 'Gửi';
    form.append(input, send);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text || !currentUser) return;
      send.disabled = true;
      input.disabled = true;
      status.textContent = '';
      try {
        await addDoc(comments, {
          ownerUid: currentUser.uid,
          ownerName: (currentUser.displayName || 'Thành viên').slice(0, 100),
          text,
          createdAt: serverTimestamp()
        });
        input.value = '';
        commentDrafts.delete(draftKey);
      } catch (error) { status.textContent = 'Không gửi được: ' + error.message; }
      finally { send.disabled = false; input.disabled = false; }
    });
    body.appendChild(form);
  } else {
    const hint = document.createElement('p');
    hint.className = 'comment-status';
    hint.textContent = 'Đăng nhập để viết bình luận.';
    body.appendChild(hint);
  }
  body.appendChild(status);
  panel.append(toggle, body);
  listenComments();
  if (expandedComments.has(post.id)) open();
  return panel;
}

async function removePost(post) {
  const isAdmin = currentUser && currentUser.uid === ADMIN_UID && ADMIN_UID !== 'PASTE_ADMIN_UID_HERE';
  const isOwner = currentUser && currentUser.uid === post.ownerUid;
  if (!isAdmin && !isOwner) {
    alert('Bạn không có quyền xóa bài đăng này.');
    return;
  }
  if (!confirm('Bạn có chắc muốn xóa bài đăng này không?')) return;
  try {
    await deleteDoc(doc(db, 'posts', post.id));
  } catch (error) {
    alert(`Không thể xóa bài đăng: ${error.message}`);
  }
}

function listenToPosts() {
  if (unsubscribePosts) unsubscribePosts();
  const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
  unsubscribePosts = onSnapshot(postsQuery, snapshot => {
    postsCache = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    renderPosts(postsCache);
  }, error => {
    gallery.textContent = `Không tải được bài đăng: ${error.message}`;
  });
}

uploadButton.addEventListener('click', async () => {
  if (!currentUser) {
    setMessage(uploadMessage, 'Vui lòng đăng nhập trước khi đăng ảnh.', true);
    return;
  }
  const file = imageInput.files?.[0];
  const note = photoNote.value.trim();
  if (!file) {
    setMessage(uploadMessage, 'Bạn hãy chọn một hình ảnh trước nhé.', true);
    return;
  }
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    setMessage(uploadMessage, 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.', true);
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    setMessage(uploadMessage, 'Ảnh vượt quá 5 MB. Vui lòng chọn ảnh nhỏ hơn.', true);
    return;
  }
  if (note.length > 300) {
    setMessage(uploadMessage, 'Ghi chú không được vượt quá 300 ký tự.', true);
    return;
  }

  uploadButton.disabled = true;
  setMessage(uploadMessage, 'Đang tải ảnh lên... vui lòng chờ.');
  try {
    const formData = new FormData();
formData.append("file", file);
formData.append("upload_preset", UPLOAD_PRESET);

const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
        method: "POST",
        body: formData
    }
);

const data = await response.json();

if (!response.ok) {
    throw new Error(data.error?.message || "Lỗi tải ảnh");
}

const imageUrl = data.secure_url;
const storagePath = data.public_id;
    await addDoc(collection(db, 'posts'), {
      ownerUid: currentUser.uid,
      ownerName: currentUser.displayName || currentUser.email || 'Thành viên',
      note,
      imageUrl,
      storagePath,
      createdAt: serverTimestamp()
    });
    imageInput.value = '';
    photoNote.value = '';
    setMessage(uploadMessage, 'Đăng ảnh thành công! Mọi người đã có thể xem ảnh.');
  } catch (error) {
    setMessage(uploadMessage, `Không thể đăng ảnh: ${error.message}`, true);
  } finally {
    uploadButton.disabled = false;
  }
});

onAuthStateChanged(auth, user => {
  currentUser = user;
  const signedIn = Boolean(user);
  authPanel.classList.toggle('hidden', signedIn);
  userBar.classList.toggle('hidden', !signedIn);
  uploadPanel.classList.toggle('hidden', !signedIn);
  if (signedIn) {
    const isAdmin = user.uid === ADMIN_UID && ADMIN_UID !== 'PASTE_ADMIN_UID_HERE';
    welcomeUser.textContent = `Xin chào, ${user.displayName || user.email}!`;
    roleLabel.textContent = isAdmin ? 'Quản trị viên' : 'Thành viên';
    roleLabel.classList.toggle('admin-role', isAdmin);
  }
  renderPosts(postsCache);
});

listenToPosts();
