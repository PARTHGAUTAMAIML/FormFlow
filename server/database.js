const { DatabaseSync } = require('node:sqlite')
const path = require('path')

const db = new DatabaseSync(path.join(__dirname, 'forms.db'))

db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    dob TEXT,
    gender TEXT,
    qualification TEXT,
    occupation TEXT,
    passingYear INTEGER,
    passingPercentage REAL,
    address TEXT,
    city TEXT,
    state TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )
`)

module.exports = db
