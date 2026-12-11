const rows = document.getElementById('requestRows');
const message = document.getElementById('requestMsg');

// Show a date as a short local date, or a dash when empty
function formatDate(value) {
  if (!value) {
    return '-';
  }
  return new Date(value).toLocaleDateString();
}

function showRequests(requests) {
  if (requests.length === 0) {
    rows.innerHTML = '';
    setMessage(message, 'You have no requests yet. Request a book from the Books page.');
    return;
  }

  setMessage(message, '');

  rows.innerHTML = requests.map((request) => {
    const overdue = request.status === 'approved'
      && request.due_date
      && new Date(request.due_date) < new Date();

    return `
      <tr>
        <td>${Number(request.id)}</td>
        <td>${esc(request.title)}<br /><span class="muted">${esc(request.author)}</span></td>
        <td><span class="badge ${esc(request.status)}">${esc(request.status)}</span></td>
        <td>${formatDate(request.requested_at)}</td>
        <td>${formatDate(request.due_date)}${overdue ? '<span class="error">Overdue</span>' : ''}</td>
        <td>${formatDate(request.returned_at)}</td>
      </tr>`;
  }).join('');
}

async function loadRequests() {
  try {
    const { res, data } = await api('/borrow/my');

    if (res.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    if (!res.ok) {
      setMessage(message, data.message || 'Could not load your requests');
      return;
    }

    showRequests(data.data);
  } catch (err) {
    setMessage(message, 'Could not connect to the server. Is the back end running?');
  }
}

// Wait until we know who is logged in, then load the list
userReady.then((user) => {
  if (!user) {
    window.location.href = 'login.html';
    return;
  }
  loadRequests();
});

// When the back end pushes a live notice, reload the list
document.addEventListener('liveNotice', loadRequests);