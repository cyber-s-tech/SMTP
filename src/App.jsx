import { useState } from 'react'
import emailjs from '@emailjs/browser'

const SERVICE_ID = 'service_7kce51r'
const TEMPLATE_ID = 'template_5bfibuk'
const PUBLIC_KEY = 'hstFXTFEFccdMPvwf'

const initialValues = { name: '', email: '', phone: '', address: '' }

const fields = [
  { name: 'name', label: 'Name', type: 'text', placeholder: 'Your full name' },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
  { name: 'phone', label: 'Phone number', type: 'tel', placeholder: '+91 98765 43210' },
  { name: 'address', label: 'Address', placeholder: 'Your address' },
]

const styles = `
* {
  box-sizing: border-box;
}

.page {
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: #f1f5f9;
}

.form {
  width: 100%;
  max-width: 460px;
  padding: 28px;
  background: #fff;
  color: #1e293b;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgb(0 0 0 / 8%);
  text-align: left;
}

.form h1 {
  margin: 0 0 24px;
  font-size: 28px;
  line-height: 1.2;
  letter-spacing: normal;
  color: #0f172a;
  text-align: center;
}

.form fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.field label {
  font-size: 14px;
  font-weight: 600;
}

.field input,
.field textarea {
  width: 100%;
  padding: 11px 12px;
  font: inherit;
  font-size: 16px;
  color: #0f172a;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  outline: none;
  resize: vertical;
}

.field input:focus,
.field textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgb(37 99 235 / 15%);
}

.field [aria-invalid="true"] {
  border-color: #dc2626;
}

.field small {
  font-size: 12px;
  color: #dc2626;
}

.form button {
  width: 100%;
  margin-top: 6px;
  padding: 12px;
  font: inherit;
  font-weight: 600;
  color: #fff;
  background: #2563eb;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}

.form button:hover {
  background: #1d4ed8;
}

.form fieldset:disabled button {
  opacity: 0.6;
  cursor: not-allowed;
}

.msg {
  margin: 16px 0 0;
  padding: 10px;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
}

.msg.success {
  color: #166534;
  background: #dcfce7;
}

.msg.error {
  color: #991b1b;
  background: #fee2e2;
}
`

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Name is required'

  if (!values.email.trim()) errors.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = 'Enter a valid email'

  const digits = values.phone.replace(/\D/g, '')
  if (!values.phone.trim()) errors.phone = 'Phone number is required'
  else if (!/^\+?[\d\s()-]+$/.test(values.phone) || digits.length < 10 || digits.length > 15)
    errors.phone = 'Enter a valid phone number'

  if (!values.address.trim()) errors.address = 'Address is required'
  return errors
}

function App() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setStatus('idle')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return

    const newErrors = validate(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    if ([SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY].some((k) => !k || k.startsWith('your_'))) {
      setErrorMsg('EmailJS keys are missing. Add them at the top of App.jsx.')
      setStatus('error')
      return
    }

    setStatus('sending')
    setErrorMsg('')
    try {
      const params = Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, value.trim()])
      )
      await emailjs.send(SERVICE_ID.trim(), TEMPLATE_ID.trim(), params, {
        publicKey: PUBLIC_KEY.trim(),
      })
      setValues(initialValues)
      setStatus('success')
    } catch (err) {
      console.error('EmailJS error:', err?.status, err?.text, err)
      setErrorMsg(
        err?.text ? `Error ${err.status}: ${err.text}` : err?.message || 'Unknown error'
      )
      setStatus('error')
    }
  }

  const sending = status === 'sending'

  return (
    <main className="page">
      <style>{styles}</style>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h1>Contact Us</h1>

        <fieldset disabled={sending}>
          {fields.map(({ name, label, ...rest }) => {
            const props = {
              id: name,
              name,
              value: values[name],
              onChange: handleChange,
              'aria-invalid': !!errors[name],
              ...rest,
            }
            return (
              <div className="field" key={name}>
                <label htmlFor={name}>{label}</label>
                {name === 'address' ? <textarea rows="4" {...props} /> : <input {...props} />}
                {errors[name] && <small role="alert">{errors[name]}</small>}
              </div>
            )
          })}

          <button type="submit">{sending ? 'Sending...' : 'Submit'}</button>
        </fieldset>

        {status === 'success' && <p className="msg success" role="status">Message sent successfully!</p>}
        {status === 'error' && <p className="msg error" role="alert">{errorMsg || 'Something went wrong. Please try again.'}</p>}
      </form>
    </main>
  )
}

export default App