const express = require('express')
const cors = require('cors')
const db = require('./database')

const app = express()
const PORT = 5000

app.use(cors())
app.use(express.json())

const fields = [
  'fullName',
  'email',
  'phone',
  'dob',
  'gender',
  'qualification',
  'occupation',
  'passingYear',
  'passingPercentage',
  'address',
  'city',
  'state'
]

function validate(data) {
  if (!data.fullName?.trim() || !data.email?.trim() || !data.phone?.trim()) {
    return 'Full name, email and phone are required.'
  }

  if (data.passingPercentage !== '' &&
      data.passingPercentage != null &&
      (!Number.isFinite(Number(data.passingPercentage)) ||
       Number(data.passingPercentage) < 0 ||
       Number(data.passingPercentage) > 100)) {
    return 'Passing percentage must be between 0 and 100.'
  }

  return null
}

app.get('/', (req, res) => {
  res.json({ message: 'FormFlow API is running' })
})

app.post('/api/forms', (req, res) => {
  const error = validate(req.body)
  if (error) return res.status(400).json({ message: error })

  const values = fields.map(field => {
    const value = req.body[field]
    return value === '' || value === undefined ? null : value
  })

  const placeholders = fields.map(() => '?').join(', ')
  const columns = fields.join(', ')

  const result = db.prepare(
    `INSERT INTO submissions (${columns}) VALUES (${placeholders})`
  ).run(...values)

  res.status(201).json({
    message: 'Form submitted successfully',
    id: Number(result.lastInsertRowid)
  })
})

app.get('/api/forms', (req, res) => {
  const records = db.prepare(
    'SELECT * FROM submissions ORDER BY id DESC'
  ).all()

  res.json(records)
})

app.get('/api/forms/:id', (req, res) => {
  const record = db.prepare(
    'SELECT * FROM submissions WHERE id = ?'
  ).get(req.params.id)

  if (!record) return res.status(404).json({ message: 'Record not found' })

  res.json(record)
})

app.put('/api/forms/:id', (req, res) => {
  const error = validate(req.body)
  if (error) return res.status(400).json({ message: error })

  const values = fields.map(field => {
    const value = req.body[field]
    return value === '' || value === undefined ? null : value
  })

  const assignments = fields.map(field => `${field} = ?`).join(', ')

  const result = db.prepare(
    `UPDATE submissions SET ${assignments} WHERE id = ?`
  ).run(...values, req.params.id)

  if (Number(result.changes) === 0) {
    return res.status(404).json({ message: 'Record not found' })
  }

  res.json({ message: 'Record updated successfully' })
})

app.delete('/api/forms/:id', (req, res) => {
  const result = db.prepare(
    'DELETE FROM submissions WHERE id = ?'
  ).run(req.params.id)

  if (Number(result.changes) === 0) {
    return res.status(404).json({ message: 'Record not found' })
  }

  res.json({ message: 'Record deleted successfully' })
})

app.listen(PORT, () => {
  console.log(`FormFlow server running at http://localhost:${PORT}`)
})
