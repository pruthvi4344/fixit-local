// Owner: Devarsh (service / address / note fields: Deep)
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Form } from 'react-bootstrap'
import { FiClock } from 'react-icons/fi'
import client from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { formatDate, formatTime } from './bookingHelpers.js'

// Free time slots on a provider profile. The customer picks a slot,
// chooses a service, types the address and clicks Book.
export default function SlotPicker({ providerId, services = [] }) {
  const { user, isProvider } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [slots, setSlots] = useState(null)
  const [selected, setSelected] = useState(null)
  const [serviceId, setServiceId] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [booking, setBooking] = useState(false)
  const [message, setMessage] = useState(null) // { variant, text }

  const loadSlots = () =>
    client
      .get(`/bookings/providers/${providerId}/slots/`)
      .then((res) => setSlots(res.data))
      .catch(() => setSlots([]))

  useEffect(() => {
    loadSlots()
  }, [providerId])

  const handleBook = () => {
    if (!selected) return
    // Guests log in first, then come straight back to this profile.
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    setBooking(true)
    setMessage(null)
    client
      .post('/bookings/', { slot: selected, service: serviceId, address, note })
      .then(() => {
        setSelected(null)
        setServiceId('')
        setAddress('')
        setNote('')
        setMessage({ variant: 'success', text: 'Booked! The provider will confirm soon.' })
      })
      .catch((err) => {
        // Django sends either {"detail": "..."} or a field error like {"address": ["..."]}
        const data = typeof err.response?.data === 'object' ? err.response.data : {}
        const text = data.detail ?? Object.values(data)[0]?.[0] ?? 'Could not book this slot, please try again.'
        setMessage({ variant: 'danger', text })
      })
      .finally(() => {
        setBooking(false)
        loadSlots()
      })
  }

  // Group the slots by date.
  const byDate = (slots ?? []).reduce((groups, slot) => {
    ;(groups[slot.date] ??= []).push(slot)
    return groups
  }, {})

  const formReady = serviceId && address.trim()

  return (
    <section className="profile-section" id="book">
      <h2>Book a time</h2>
      {message && (
        <Alert variant={message.variant}>
          {message.text}{' '}
          {message.variant === 'success' && <Link to="/my-bookings">See my bookings</Link>}
        </Alert>
      )}
      {slots === null && <p className="text-muted">Loading available times...</p>}
      {slots !== null && slots.length === 0 && (
        <p className="text-muted">No free times right now. Please check back soon.</p>
      )}

      {Object.entries(byDate).map(([date, daySlots]) => (
        <div key={date} className="mb-3">
          <strong>{formatDate(date)}</strong>
          <div className="d-flex flex-wrap gap-2 mt-2">
            {daySlots.map((slot) => (
              <Button
                key={slot.id}
                size="sm"
                variant={selected === slot.id ? 'dark' : 'outline-secondary'}
                disabled={isProvider}
                onClick={() => setSelected(slot.id)}
                aria-pressed={selected === slot.id}
              >
                <FiClock /> {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
              </Button>
            ))}
          </div>
        </div>
      ))}

      {/* Once a logged-in customer picks a slot, ask for the booking details. */}
      {selected && user && !isProvider && (
        <div className="mt-3" style={{ maxWidth: 480 }}>
          <Form.Group className="mb-2">
            <Form.Label>Service</Form.Label>
            <Form.Select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              <option value="">Choose a service</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.title} - ${s.price}</option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Address</Form.Label>
            <Form.Control value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Windsor" />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Note for the provider (optional)</Form.Label>
            <Form.Control as="textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </Form.Group>
        </div>
      )}

      {slots?.length > 0 && !isProvider && (
        <Button
          className="btn-orange mt-2"
          disabled={!selected || booking || (user && !formReady)}
          onClick={handleBook}
        >
          {booking ? 'Booking...' : user ? 'Book' : 'Log in to book'}
        </Button>
      )}
    </section>
  )
}