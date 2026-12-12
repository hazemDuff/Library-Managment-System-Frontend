# Library Front End
This is the front end of the Library Borrowing and Resource Management System. It’s a plain HTML,CSS and JavaScript site which talks to the back end repo, Library-Managment-System via its REST API and web socket. The front end is kept in its own repo.

# Pages
- Index.html – book list with search, catagory and available only filter along with a request button
- Login.html , signup.html – login and make an account(min 10 chars with upper case, lower case, num, spec char – same on back-end).
- Home.html – Change my name and password and logout.
- Requests.html – My borrow requests (showing status and overdue)
- Admin.html (for admins only) – Manage books(approve,reject,return), show overdue, block and unblock users.

The backend sends a web-socket msg when the admin does any of the above and the page pops up and refreshes the table(no reload).

# How to run
1. Start up the backend (see README) @ http://127.0.0.1:3000
2. Install the Live Server extension in VS Code
3. Right click on index.html and select open with live server and go to http://127.0.0.1:5500 or http://localhost:5500. The page and the api need to be called the same thing (the login cookie is SameSite=strict).

# Security
Login uses an HttpOnly session cookie on the server side (nothing is put into localStorage or sessionStorage). All text from the server is run through esc() or textContent (XSS). The back end checks everything again (and protects the admin routes).