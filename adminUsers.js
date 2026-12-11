const userRows = document.getElementById('userRows');
const usersMsg = document.getElementById('usersMsg');

// Tell the tab system how to load this tab
loaders.users = loadUsers;

async function loadUsers() {
  try {
    const { res, data } = await api('/admin/users');

    if (!res.ok) {
      setMessage(usersMsg, data.message || 'Could not load the users');
      return;
    }

    setMessage(usersMsg, data.data.length ? '' : 'No users found');

    userRows.innerHTML = data.data.map((user) => {
      const id = Number(user.id);
      const blocked = Number(user.is_blocked) === 1;

      let action = '-';
      if (user.role !== 'admin') {
        action = blocked
          ? `<button class="small" data-action="unblock" data-id="${id}">Unblock</button>`
          : `<button class="small danger" data-action="block" data-id="${id}">Block</button>`;
      }

      return `
        <tr>
          <td>${id}</td>
          <td>${esc(user.full_name)}</td>
          <td>${esc(user.email)}</td>
          <td>${esc(user.role)}</td>
          <td>${formatDate(user.created_at)}</td>
          <td><span class="badge ${blocked ? 'rejected' : 'approved'}">${blocked ? 'Blocked' : 'Active'}</span></td>
          <td>${action}</td>
        </tr>`;
    }).join('');
  } catch (err) {
    setMessage(usersMsg, 'Could not connect to the server');
  }
}

userRows.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) {
    return;
  }

  try {
    const { res, data } = await api(`/admin/users/${Number(button.dataset.id)}/${button.dataset.action}`, {
      method: 'PUT'
    });
    showToast(data.message || (res.ok ? 'Done' : 'Action failed'));
  } catch (err) {
    showToast('Could not connect to the server');
  }

  loadUsers();
});