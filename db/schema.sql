CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  rating INTEGER CHECK (rating BETWEEN 1 AND 10),
  date_read DATE,
  notes TEXT,
  isbn VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);