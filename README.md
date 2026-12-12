# Library Front End
Front end of the Library Borrowing and Resource Management System (KH5041CMD). Plain HTML, CSS and JavaScript that talks to the back end repository, Library-Managment-System, through its REST API. Keeping the front end in its own repository follows the course frontend-base example; all code here was written from scratch.

## Pages
| File | What it does | Who can use it |
|---|---|---|
| index.html | Book list with search, category and available-only filters, and a Request button | Logged-in users |
| login.html | Log in | Everyone |
| signup.html | Create an account (10+ characters with upper and lower case letters, a number and a special character) | Everyone |
| home.html | Change my name or password, and log out | Logged-in users |
| requests.html | My borrow requests with status badges and an overdue warning | Logged-in users |
| admin.html | Manage books, approve, reject and return requests, list overdue requests, block and unblock users | Admins only |

Shared files: config.js (API address and helpers), nav.js (navigation bar and notices) and style.css. Each page has its own script: login.js, signup.js, home.js, books.js, requests.js, admin.js and adminUsers.js.

Every 15 seconds the page asks the back end whether one of my requests changed (HTTP polling). A pop-up appears and the table refreshes without a reload.

## Third-party plugins
None. Live Server is only a VS Code tool for serving the files while developing.

## How to run
1. Start the back end (see its README) at http://127.0.0.1:3000.
2. Install the Live Server extension in VS Code.
3. Right-click index.html, choose Open with Live Server, and open http://127.0.0.1:5500 or http://localhost:5500. The page and the API must use the same name (the login cookie is SameSite strict).

## Security
- Login uses a server-side HttpOnly session cookie; nothing is stored in localStorage or sessionStorage.
- Server text goes through esc() or textContent (XSS protection).