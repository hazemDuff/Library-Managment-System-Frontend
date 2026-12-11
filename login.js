document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const message = document.getElementById('loginMsg');
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value; // never trim a password

  if (!email || !password) {
    setMessage(message, 'Enter your email and your password');
    return;
  }

  try {
    const { res, data } = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (res.ok) {
      window.location.href = 'index.html';
    } else {
      setMessage(message, data.message || 'Login failed');
    }
  } catch (err) {
    setMessage(message, 'Could not connect to the server. Is the back end running?');
  }
});