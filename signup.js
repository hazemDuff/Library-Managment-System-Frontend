document.getElementById('signupForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const nameMsg = document.getElementById('nameMsg');
  const emailMsg = document.getElementById('emailMsg');
  const passwordMsg = document.getElementById('passwordMsg');

  const fullName = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value; // never trim a password

  // Same rules as the back end: it checks them again
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{10,}$/;

  let valid = true;

  if (fullName.length < 2) {
    setMessage(nameMsg, 'Name must be at least 2 characters');
    valid = false;
  } else {
    setMessage(nameMsg, '');
  }

  if (!emailPattern.test(email)) {
    setMessage(emailMsg, 'Enter a valid email');
    valid = false;
  } else {
    setMessage(emailMsg, '');
  }

  if (!passwordPattern.test(password)) {
    setMessage(passwordMsg, '10+ characters with upper, lower, number and special character');
    valid = false;
  } else {
    setMessage(passwordMsg, '');
  }

  if (!valid) {
    return;
  }

  try {
    const { res, data } = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password })
    });

    if (res.ok) {
      // Registering does not log you in, so go to the login page
      window.location.href = 'login.html';
    } else {
      const problems = data.errors ? data.errors.join(' ') : data.message;
      setMessage(passwordMsg, problems || 'Sign up failed');
    }
  } catch (err) {
    setMessage(passwordMsg, 'Could not connect to the server. Is the back end running?');
  }
});