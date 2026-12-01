// Owner: Devarsh (Cancel / Review buttons: Deep)
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Table } from 'react-bootstrap'
import client from '../api/client.js'
import { formatDate, formatTime, stars, statusVariant } from '../components/bookingHelpers.js'

export default function MyBookings() {
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')

  const load = () =>
    client
      .get('/bookings/mine/')
      .then((res) => setBookings(res.data))
      .catch(() => setError('Could not load your bookings, please refresh the page.'))

  useEffect(() => {
    load()
  }, [])

  const handleCancel = (id) => {
    if (!window.confirm('Cancel this booking?')) return
    client
      .post(`/bookings/${id}/cancel/`)
      .then(load)
      .catch(() => setError('Could not cancel this booking, please try again.'))
  }

  if (!bookings && !error) return <p>Loading...</p>

  return (
    <div>
      <h1 className="h3 mb-3">My bookings</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      {bookings?.length === 0 ? (
        <p className="text-muted">
          You haven't booked anything yet. <Link to="/services">Find a provider</Link>
        </p>
      ) : (
        <Table responsive hover className="align-middle">
          <thead>
            <tr>
              <th>Provider</th>
              <th>Service</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings?.map((b) => (
              <tr key={b.id}>
                <td><Link to={`/providers/${b.provider_id}`}>{b.provider_name}</Link></td>
                <td>{b.service_title || '-'}</td>
                <td>{formatDate(b.date)}</td>
                <td>{formatTime(b.start_time)} - {formatTime(b.end_time)}</td>
                <td><Badge bg={statusVariant[b.status] ?? 'secondary'}>{b.status_label}</Badge></td>
                <td className="text-end">
                  {/* Pending or accepted: the customer can still cancel. */}
                  {(b.status === 'pending' || b.status === 'accepted') && (
                    <Button size="sm" variant="outline-danger" onClick={() => handleCancel(b.id)}>Cancel</Button>
                  )}
                  {/* Completed and not reviewed yet: show the review link. */}
                  {b.status === 'completed' && b.review_rating === null && (
                    <Link to={`/review/${b.id}`} className="btn btn-sm btn-orange">Leave a review</Link>
                  )}
                  {/* Already reviewed: show the stars they gave. */}
                  {b.review_rating !== null && <span className="text-warning">{stars(b.review_rating)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  )
}