let currentUser = null;
let knownStatuses = null;

// Small pop-up in the corner
function showToast(text) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = text;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// Every 15 seconds ask the back end for my requests and compare with last time
function startPolling() {
  setInterval(async () => {
    try {
      const { res, data } = await api('/borrow/my');
      if (!res.ok) {
        return;
      }

      const current = {};
      data.data.forEach((request) => {
        current[request.id] = request.status;
      });

      if (knownStatuses) {
        Object.keys(current).forEach((id) => {
          if (knownStatuses[id] && knownStatuses[id] !== current[id]) {
            const words = {
              approved: 'Your request was approved',
              rejected: 'Your request was rejected',
              returned: 'Your book was marked as returned'
            };
            showToast(words[current[id]] || 'Library update');
            document.dispatchEvent(new CustomEvent('liveNotice'));
          }
        });
      }

      knownStatuses = current;
    } catch (err) {
      // try again in 15 seconds
    }
  }, 15000);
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
    startPolling();
  }

  return currentUser;
})();