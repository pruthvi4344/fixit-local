// Owner: Deep
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Form } from 'react-bootstrap'
import client from '../api/client.js'

// Opened from My Bookings: /review/<bookingId>. Only for completed bookings.
export default function Review() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Find this booking in the customer's list so we can show who they're reviewing.
  useEffect(() => {
    client
      .get('/bookings/mine/')
      .then((res) => setBooking(res.data.find((b) => String(b.id) === bookingId) ?? false))
      .catch(() => setBooking(false))
  }, [bookingId])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (rating === 0) {
      setError('Please choose a rating.')
      return
    }
    setSaving(true)
    setError('')
    client
      .post('/reviews/', { booking: bookingId, rating, comment })
      .then(() => navigate('/my-bookings'))
      .catch((err) => {
        const data = err.response?.data ?? {}
        setError(data.booking?.[0] ?? data.rating?.[0] ?? 'Could not save your review, please try again.')
      })
      .finally(() => setSaving(false))
  }

  if (booking === null) return <p>Loading...</p>
  if (booking === false) {
    return <Alert variant="warning">We couldn't find that booking. <Link to="/my-bookings">Back to my bookings</Link></Alert>
  }

  return (
    <div style={{ maxWidth: 520 }}>
      <h1 className="h3 mb-1">Leave a review</h1>
      <p className="text-muted">
        {booking.provider_name}{booking.service_title && ` · ${booking.service_title}`}
      </p>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Form.Label>Rating</Form.Label>
        {/* Five clickable stars: clicking the 4th star sets the rating to 4. */}
        <div className="mb-3" style={{ fontSize: '2rem' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              style={{ background: 'none', border: 'none', padding: '0 2px', color: n <= rating ? '#F5A623' : '#ccc' }}
            >
              ★
            </button>
          ))}
        </div>

        <Form.Group className="mb-3">
          <Form.Label>Comment (optional)</Form.Label>
          <Form.Control as="textarea" rows={4} value={comment} onChange={(e) => setComment(e.target.value)} />
        </Form.Group>

        <Button type="submit" className="btn-orange" disabled={saving}>
          {saving ? 'Saving...' : 'Submit review'}
        </Button>
      </Form>
    </div>
  )
}