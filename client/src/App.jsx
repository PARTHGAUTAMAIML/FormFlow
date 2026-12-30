import { useState } from 'react'
import './App.css'

function App() {
  const initialForm = {
    fullName: '', email: '', phone: '', dob: '',
    gender: '', qualification: '', occupation: '',
    passingYear: '', passingPercentage: '',
    address: '', city: '', state: ''
  }

  const [form, setForm] = useState(initialForm)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [submissions, setSubmissions] = useState([])
  const [showSubmissions, setShowSubmissions] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const payload = {
        ...form,
        passingYear: form.passingYear ? Number(form.passingYear) : null,
        passingPercentage: form.passingPercentage
          ? Number(form.passingPercentage)
          : null
      }

      const response = await fetch('http://localhost:5000/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Submission failed')
      }

      setMessage(`Success! Your form was saved. Record ID: ${result.id}`)
      setForm(initialForm)
    } catch (error) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/forms')

      if (!response.ok) {
        throw new Error('Could not retrieve submissions')
      }

      const records = await response.json()
      setSubmissions(records)
      setShowSubmissions(true)
    } catch (error) {
      setMessage(`Error: ${error.message}`)
    }
  }

  return (
    <div className="page">
      <header className="navbar">
        <h2>FormFlow.</h2>
        <span>Online Form Submission</span>
      </header>

      <main className="container">
        <div className="heading">
          <p className="tag">REGISTRATION PORTAL</p>
          <h1>Personal Information Form</h1>
          <p>Please provide your details below.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <h3>Personal Details</h3>

          <div className="form-grid">
            {[
              ['fullName', 'Full Name', 'text'],
              ['email', 'Email Address', 'email'],
              ['phone', 'Mobile Number', 'tel'],
              ['dob', 'Date of Birth', 'date'],
              ['occupation', 'Occupation', 'text'],
              ['city', 'City', 'text'],
              ['state', 'State', 'text']
            ].map(([name, label, type]) => (
              <div className="field" key={name}>
                <label>{label}</label>
                <input
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  required={['fullName', 'email', 'phone'].includes(name)}
                />
              </div>
            ))}

            <div className="field">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange}>
                <option value="">Select gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </select>
            </div>

            <div className="field">
              <label>Qualification</label>
              <select name="qualification" value={form.qualification} onChange={handleChange}>
                <option value="">Select qualification</option>
                <option>High School</option>
                <option>Diploma</option>
                <option>Graduate</option>
                <option>Post Graduate</option>
                <option>Other</option>
              </select>
            </div>

            <div className="field">
              <label>Previous Year Passing Year</label>
              <input
                type="number"
                name="passingYear"
                value={form.passingYear}
                onChange={handleChange}
                min="1950"
                max="2026"
                placeholder="Example: 2025"
              />
            </div>

            <div className="field">
              <label>Previous Year Passing Percentage (%)</label>
              <input
                type="number"
                name="passingPercentage"
                value={form.passingPercentage}
                onChange={handleChange}
                min="0"
                max="100"
                step="0.01"
                placeholder="Example: 85.50"
              />
            </div>

            <div className="field full">
              <label>Residential Address</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>

          <div className="actions">
            <button
              type="reset"
              className="reset"
              onClick={() => {
                setForm(initialForm)
                setMessage('')
              }}
            >
              Clear Form
            </button>

            <button type="submit" className="submit" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Information →'}
            </button>
          </div>

          {message && <p role="status">{message}</p>}
        </form>

        <div className="actions">
          <button
            type="button"
            className="submit"
            onClick={fetchSubmissions}
          >
            View Saved Submissions
          </button>
        </div>

        {showSubmissions && (
          <section>
            <h3>Saved Submissions ({submissions.length})</h3>
            {submissions.length === 0 ? (
              <p>No submissions found.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>City</th>
                      <th>Passing Year</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>{record.fullName}</td>
                        <td>{record.email}</td>
                        <td>{record.city}</td>
                        <td>{record.passingYear}</td>
                        <td>{record.passingPercentage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      <footer>© 2026 FormFlow. All rights reserved.</footer>
    </div>
  )
}

export default App
