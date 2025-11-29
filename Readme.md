# Book Notes App

A small web app to track non-fiction books I have read, inspired by Derek Sivers' book notes.

Built with:

- Node.js
- Express.js
- PostgreSQL
- EJS
- Open Library Covers API

## Features

- Add books with:
  - Title
  - Author
  - Rating
  - Date read
  - Notes / summary
  - ISBN
- View all books in a list with:
  - Book cover (via Open Library Covers API)
  - Your notes and rating
- Sort books by:
  - Recency (date read)
  - Rating
  - Title
- Update existing entries
- Delete entries
- Search Open Library API by title to get ISBN suggestions

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd book-notes-app
npm install