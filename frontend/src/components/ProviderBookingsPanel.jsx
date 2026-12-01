// Owner: Devarsh (Complete button, service / address / note: Deep)
import { useEffect, useState } from 'react'
import { Alert, Badge, Button, Card, Table } from 'react-bootstrap'
import client from '../api/client.js'
import { formatDate, formatTime, statusVariant } from './bookingHelpers.js'

// Dashboard section: bookings from customers.
// Pending -> provider clicks Accept. Accepted -> provider clicks Complete when the job is done.
export default function ProviderBookingsPanel() {
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')

  const load = () =>
    client
      .get('/bookings/incoming/')
      .then((res) => setBookings(res.data))
      .catch(() => setError('Could not load your bookings.'))

  useEffect(() => {
    load()
  }, [])

  // action is "accept" or "complete": the same URL pattern on the server.
  const changeStatus = (id, action) => {
    setError('')
    client
      .post(`/bookings/${id}/${action}/`)
      .then(load)
      .catch((err) => setError(err.response?.data?.detail ?? 'Could not update this booking, please try again.'))
  }

  const pending = bookings.filter((b) => b.status === 'pending').length

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header className="bg-white py-3">
        <h2 className="h5 mb-0">
          Bookings {pending > 0 && <Badge bg="warning" text="dark" className="ms-2">{pending} new</Badge>}
        </h2>
      </Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        {bookings.length === 0 ? (
          <p className="text-muted mb-0">No bookings yet. Customers can book once you add time slots.</p>
        ) : (
          <Table responsive striped className="mb-0 align-middle">
            <thead>
              <tr>
                <th>Customer</th><th>Service</th><th>Date</th><th>Time</th><th>Address</th><th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.customer_name}</td>
                  <td>{b.service_title || '-'}</td>
                  <td>{formatDate(b.date)}</td>
                  <td>{formatTime(b.start_time)} - {formatTime(b.end_time)}</td>
                  <td>
                    {b.address || '-'}
                    {b.note && <div className="small text-muted">Note: {b.note}</div>}
                  </td>
                  <td><Badge bg={statusVariant[b.status] ?? 'secondary'}>{b.status_label}</Badge></td>
                  <td className="text-end">
                    {b.status === 'pending' && (
                      <Button size="sm" variant="success" onClick={() => changeStatus(b.id, 'accept')}>Accept</Button>
                    )}
                    {b.status === 'accepted' && (
                      <Button size="sm" variant="primary" onClick={() => changeStatus(b.id, 'complete')}>Complete</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  )
}