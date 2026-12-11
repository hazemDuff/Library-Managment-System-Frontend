const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{10,}$/;

// Only logged-in users may see this page
userReady.then((user) => {
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  const name = user.fullName || user.full_name || '';
  document.getElementById('welcome').textContent = `Welcome, ${name}`;
  document.getElementById('newName').value = name;
});

// Change name
document.getElementById('nameForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const message = document.getElementById('nameMsg');
  const fullName = document.getElementById('newName').value.trim();

  if (fullName.length < 2) {
    setMessage(message, 'Name must be at least 2 characters');
    return;
  }

  try {
    const { res, data } = await api('/users/me', {
      method: 'PUT',
      body: JSON.stringify({ fullName })
    });

    if (res.ok) {
      document.getElementById('welcome').textContent = `Welcome, ${fullName}`;
      setMessage(message, data.message || 'Name updated', true);
    } else {
      const problems = data.errors ? data.errors.join(' ') : data.message;
      setMessage(message, problems || 'Could not update the name');
    }
  } catch (err) {
    setMessage(message, 'Could not connect to the server');
  }
});

// Change password
document.getElementById('passwordForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const message = document.getElementById('passwordMsg');
  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;

  if (!currentPassword) {
    setMessage(message, 'Enter your current password');
    return;
  }

  if (!passwordPattern.test(newPassword)) {
    setMessage(message, 'New password: 10+ characters with upper, lower, number and special character');
    return;
  }

  try {
    const { res, data } = await api('/users/me', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    });

    if (res.ok) {
      // The back end ended every session, so we must log in again
      setMessage(message, data.message || 'Password changed. Please log in again.', true);
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
    } else {
      const problems = data.errors ? data.errors.join(' ') : data.message;
      setMessage(message, problems || 'Could not change the password');
    }
  } catch (err) {
    setMessage(message, 'Could not connect to the server');
  }
});

// Log out
document.getElementById('logoutBtn').addEventListener('click', async () => {
  const message = document.getElementById('logoutMsg');

  try {
    await api('/auth/logout', { method: 'POST' });
    window.location.href = 'login.html';
  } catch (err) {
    setMessage(message, 'Could not connect to the server');
  }
});