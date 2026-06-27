-- Database Schema
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL,
    purpose TEXT,
    contact_method VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(20),
    telegram VARCHAR(100),
    launch_link TEXT,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

