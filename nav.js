let currentUser = null;

// Small pop-up in the corner
function showToast(text) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = text;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// Live notices: the back end pushes a message when an admin decides on your request
function startLiveNotices() {
  const socket = new WebSocket(WS_URL);

  socket.onmessage = (event) => {
    let notice;
    try {
      notice = JSON.parse(event.data);
    } catch (err) {
      return;
    }

    const words = {
      REQUEST_APPROVED: 'Your request was approved',
      REQUEST_REJECTED: 'Your request was rejected',
      REQUEST_RETURNED: 'Your book was marked as returned'
    };

    showToast(words[notice.event] || 'Library update');
    document.dispatchEvent(new CustomEvent('liveNotice', { detail: notice }));
  };
}

// Draw the bar: the links depend on who is logged in
function buildNav() {
  const holder = document.getElementById('nav');
  if (!holder) {
    return;
  }

  let links = '<a href="index.html">Books</a>';

  if (currentUser) {
    links += '<a href="requests.html">My requests</a>';
    if (currentUser.role === 'admin') {
      links += '<a href="admin.html">Admin</a>';
    }
    links += '<a href="home.html">My account</a>';
  } else {
    links += '<a href="login.html">Login</a><a href="signup.html">Sign Up</a>';
  }

  holder.innerHTML = `
    <nav class="navbar">
      <h2>Library <span>System</span></h2>
      <div class="nav-links">${links}</div>
    </nav>`;
}

// Runs once on every page: asks the back end who is logged in
const userReady = (async () => {
  try {
    const { res, data } = await api('/auth/me');
    if (res.ok) {
      currentUser = data.user || data;
    }
  } catch (err) {
    currentUser = null;
  }

  buildNav();

  if (currentUser) {
    startLiveNotices();
  }

  return currentUser;
})();