const grid = document.getElementById('bookGrid');
const message = document.getElementById('bookMsg');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const availableBox = document.getElementById('available');

let categoriesLoaded = false;
let searchTimer;

// Fill the category dropdown once, from the first (unfiltered) list
function fillCategories(books) {
  if (categoriesLoaded) {
    return;
  }

  const names = [...new Set(books.map((book) => book.category))].sort();

  names.forEach((name) => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    categorySelect.appendChild(option);
  });

  categoriesLoaded = true;
}

// Draw one card per book
function showBooks(books) {
  if (books.length === 0) {
    grid.innerHTML = '';
    setMessage(message, 'No books found');
    return;
  }

  setMessage(message, '');

  grid.innerHTML = books.map((book) => `
    <div class="book-card">
      <h3>${esc(book.title)}</h3>
      <p>by ${esc(book.author)}</p>
      <p>${esc(book.category)}</p>
      <p>${esc(book.description)}</p>
      <p>Available: ${Number(book.available_copies)} of ${Number(book.total_copies)}</p>
      <button class="request-btn" data-id="${Number(book.id)}"
        ${book.available_copies > 0 ? '' : 'disabled'}>
        ${book.available_copies > 0 ? 'Request' : 'No copies left'}
      </button>
    </div>
  `).join('');
}

// Ask the back end for the books that match the filters
async function loadBooks() {
  const params = new URLSearchParams();

  if (searchInput.value.trim()) {
    params.set('search', searchInput.value.trim());
  }
  if (categorySelect.value) {
    params.set('category', categorySelect.value);
  }
  if (availableBox.checked) {
    params.set('available', 'true');
  }

  try {
    const { res, data } = await api(`/books?${params.toString()}`);

    if (!res.ok) {
      grid.innerHTML = '';
      setMessage(message, data.message || 'Could not load the books');
      return;
    }

    fillCategories(data.data);
    showBooks(data.data);
  } catch (err) {
    setMessage(message, 'Could not connect to the server. Is the back end running?');
  }
}

// Click on a Request button (one listener for all the cards)
grid.addEventListener('click', async (event) => {
  const button = event.target.closest('.request-btn');
  if (!button) {
    return;
  }

  const user = await userReady;
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  button.disabled = true;

  try {
    const { res, data } = await api('/borrow', {
      method: 'POST',
      body: JSON.stringify({ bookId: Number(button.dataset.id) })
    });

    if (res.ok) {
      showToast('Request sent. Wait for the admin to decide.');
    } else {
      showToast(data.message || 'Request failed');
    }
  } catch (err) {
    showToast('Could not connect to the server');
  }

  loadBooks();
});

// Filters: search waits until you stop typing, the others react at once
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadBooks, 300);
});
categorySelect.addEventListener('change', loadBooks);
availableBox.addEventListener('change', loadBooks);

loadBooks();