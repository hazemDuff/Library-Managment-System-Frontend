const tabButtons = document.querySelectorAll('.tabs button');
const loaders = { books: loadBooks, requests: loadRequests, overdue: loadOverdue };
let currentTab = 'books';

// Short date, or a dash when there is no date
function formatDate(value) {
  if (!value) {
    return '-';
  }
  return new Date(value).toLocaleDateString();
}

// The back end's list of problems, or its message, or our own fallback
function problemsOf(data, fallback) {
  return data.errors ? data.errors.join(' ') : (data.message || fallback);
}

// Show one tab and hide the others, then load its data
function showTab(name) {
  currentTab = name;

  tabButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === name);
    document.getElementById(`tab-${button.dataset.tab}`).hidden = button.dataset.tab !== name;
  });

  loaders[name]();
}

tabButtons.forEach((button) => {
  button.addEventListener('click', () => showTab(button.dataset.tab));
});

/* ---------------- Books tab ---------------- */

const bookRows = document.getElementById('bookRows');
const booksMsg = document.getElementById('booksMsg');
const bookForm = document.getElementById('bookForm');
const formMsg = document.getElementById('bookFormMsg');
const titleInput = document.getElementById('titleInput');
const authorInput = document.getElementById('authorInput');
const categoryInput = document.getElementById('categoryInput');
const descriptionInput = document.getElementById('descriptionInput');
const copiesInput = document.getElementById('copiesInput');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

let editingId = null;
let loadedBooks = [];

async function loadBooks() {
  try {
    const { res, data } = await api('/books');

    if (!res.ok) {
      setMessage(booksMsg, data.message || 'Could not load the books');
      return;
    }

    loadedBooks = data.data;
    setMessage(booksMsg, loadedBooks.length ? '' : 'No books yet');

    bookRows.innerHTML = loadedBooks.map((book) => `
      <tr>
        <td>${Number(book.id)}</td>
        <td>${esc(book.title)}</td>
        <td>${esc(book.author)}</td>
        <td>${esc(book.category)}</td>
        <td>${Number(book.available_copies)} / ${Number(book.total_copies)}</td>
        <td>
          <button class="small" data-action="edit" data-id="${Number(book.id)}">Edit</button>
          <button class="small danger" data-action="delete" data-id="${Number(book.id)}">Delete</button>
        </td>
      </tr>`).join('');
  } catch (err) {
    setMessage(booksMsg, 'Could not connect to the server');
  }
}

function resetBookForm() {
  editingId = null;
  bookForm.reset();
  document.getElementById('formTitle').textContent = 'Add a book';
  saveBtn.textContent = 'Add book';
  cancelBtn.hidden = true;
  setMessage(formMsg, '');
}

function startEdit(book) {
  editingId = book.id;
  titleInput.value = book.title;
  authorInput.value = book.author;
  categoryInput.value = book.category;
  descriptionInput.value = book.description || '';
  copiesInput.value = book.total_copies;

  document.getElementById('formTitle').textContent = 'Edit book';
  saveBtn.textContent = 'Save changes';
  cancelBtn.hidden = false;
  setMessage(formMsg, '');
  bookForm.scrollIntoView({ behavior: 'smooth' });
}

bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const book = {
    title: titleInput.value.trim(),
    author: authorInput.value.trim(),
    category: categoryInput.value.trim(),
    description: descriptionInput.value.trim(),
    totalCopies: Number(copiesInput.value)
  };

  // Same limits as the back end, which checks them again
  const problems = [];
  if (!book.title || book.title.length > 100) {
    problems.push('Title is required (max 100 characters).');
  }
  if (!book.author || book.author.length > 100) {
    problems.push('Author is required (max 100 characters).');
  }
  if (!book.category || book.category.length > 50) {
    problems.push('Category is required (max 50 characters).');
  }
  if (book.description.length > 1000) {
    problems.push('Description is too long (max 1000 characters).');
  }
  if (!Number.isInteger(book.totalCopies) || book.totalCopies < 1 || book.totalCopies > 1000) {
    problems.push('Total copies must be a whole number from 1 to 1000.');
  }

  if (problems.length > 0) {
    setMessage(formMsg, problems.join(' '));
    return;
  }

  const path = editingId ? `/admin/books/${editingId}` : '/admin/books';
  const method = editingId ? 'PUT' : 'POST';

  try {
    const { res, data } = await api(path, { method, body: JSON.stringify(book) });

    if (res.ok) {
      showToast(data.message || 'Saved');
      resetBookForm();
      loadBooks();
    } else {
      setMessage(formMsg, problemsOf(data, 'Could not save the book'));
    }
  } catch (err) {
    setMessage(formMsg, 'Could not connect to the server');
  }
});

cancelBtn.addEventListener('click', resetBookForm);

bookRows.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) {
    return;
  }

  const id = Number(button.dataset.id);

  if (button.dataset.action === 'edit') {
    startEdit(loadedBooks.find((book) => book.id === id));
    return;
  }

  if (button.dataset.action === 'delete') {
    if (!confirm('Delete this book?')) {
      return;
    }

    try {
      const { res, data } = await api(`/admin/books/${id}`, { method: 'DELETE' });
      showToast(data.message || (res.ok ? 'Book deleted' : 'Could not delete the book'));

      if (res.ok) {
        if (editingId === id) {
          resetBookForm();
        }
        loadBooks();
      }
    } catch (err) {
      showToast('Could not connect to the server');
    }
  }
});

/* ---------------- Requests tab ---------------- */

const requestRows = document.getElementById('requestRows');
const requestsMsg = document.getElementById('requestsMsg');
const statusFilter = document.getElementById('statusFilter');

// Which buttons a request gets depends on its status
function requestButtons(request) {
  const id = Number(request.id);

  if (request.status === 'pending') {
    return `<button class="small" data-action="approve" data-id="${id}">Approve</button>
            <button class="small danger" data-action="reject" data-id="${id}">Reject</button>`;
  }

  if (request.status === 'approved') {
    return `<button class="small secondary" data-action="return" data-id="${id}">Mark returned</button>`;
  }

  return '-';
}

async function loadRequests() {
  const query = statusFilter.value ? `?status=${encodeURIComponent(statusFilter.value)}` : '';

  try {
    const { res, data } = await api(`/admin/borrow${query}`);

    if (!res.ok) {
      setMessage(requestsMsg, data.message || 'Could not load the requests');
      return;
    }

    setMessage(requestsMsg, data.data.length ? '' : 'No requests found');

    requestRows.innerHTML = data.data.map((request) => `
      <tr>
        <td>${Number(request.id)}</td>
        <td>${esc(request.full_name)}<br /><small>${esc(request.email)}</small></td>
        <td>${esc(request.title)}</td>
        <td><span class="badge ${esc(request.status)}">${esc(request.status)}</span></td>
        <td>${formatDate(request.requested_at)}</td>
        <td>${formatDate(request.due_date)}</td>
        <td>${requestButtons(request)}</td>
      </tr>`).join('');
  } catch (err) {
    setMessage(requestsMsg, 'Could not connect to the server');
  }
}

statusFilter.addEventListener('change', loadRequests);

// Send approve, reject or return for one request
async function decide(id, action) {
  try {
    const { res, data } = await api(`/admin/borrow/${id}/${action}`, { method: 'PUT' });
    showToast(data.message || (res.ok ? 'Done' : 'Action failed'));
  } catch (err) {
    showToast('Could not connect to the server');
  }
}

async function handleDecisionClick(event) {
  const button = event.target.closest('button');
  if (!button) {
    return;
  }

  await decide(Number(button.dataset.id), button.dataset.action);
  loaders[currentTab]();
}

requestRows.addEventListener('click', handleDecisionClick);

/* ---------------- Overdue tab ---------------- */

const overdueRows = document.getElementById('overdueRows');
const overdueMsg = document.getElementById('overdueMsg');

async function loadOverdue() {
  try {
    const { res, data } = await api('/admin/borrow/overdue');

    if (!res.ok) {
      setMessage(overdueMsg, data.message || 'Could not load the overdue requests');
      return;
    }

    setMessage(overdueMsg, data.data.length ? '' : 'No overdue requests');

    overdueRows.innerHTML = data.data.map((request) => `
      <tr>
        <td>${Number(request.id)}</td>
        <td>${esc(request.full_name)}<br /><small>${esc(request.email)}</small></td>
        <td>${esc(request.title)}</td>
        <td>${formatDate(request.due_date)}</td>
        <td><button class="small secondary" data-action="return" data-id="${Number(request.id)}">Mark returned</button></td>
      </tr>`).join('');
  } catch (err) {
    setMessage(overdueMsg, 'Could not connect to the server');
  }
}

overdueRows.addEventListener('click', handleDecisionClick);

/* ---------------- Start ---------------- */

userReady.then((user) => {
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  if (user.role !== 'admin') {
    window.location.href = 'index.html';
    return;
  }

  showTab('books');
});