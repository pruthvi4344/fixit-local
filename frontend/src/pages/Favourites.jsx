// Owner: Deep
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, ListGroup } from 'react-bootstrap'
import client from '../api/client.js'

// Every provider the customer saved with the ♥ button.
export default function Favourites() {
  const [favourites, setFavourites] = useState(null)
  const [error, setError] = useState('')

  const load = () =>
    client
      .get('/reviews/favourites/')
      .then((res) => setFavourites(res.data))
      .catch(() => setError('Could not load your favourites.'))

  useEffect(() => {
    load()
  }, [])

  // The same toggle URL as the ♥ button: posting again removes it.
  const handleRemove = (providerId) => {
    client.post(`/reviews/favourites/${providerId}/`).then(load)
  }

  if (error) return <Alert variant="danger">{error}</Alert>
  if (!favourites) return <p>Loading...</p>

  return (
    <div>
      <h1 className="h3 mb-3">My favourites</h1>
      {favourites.length === 0 ? (
        <p className="text-muted">
          No favourites yet. Tap ♡ on a provider's profile to save them. <Link to="/services">Browse providers</Link>
        </p>
      ) : (
        <ListGroup>
          {favourites.map((f) => (
            <ListGroup.Item key={f.id} className="d-flex justify-content-between align-items-center">
              <div>
                <Link to={`/providers/${f.provider_id}`}><strong>{f.provider_name}</strong></Link>
                {f.city && <div className="small text-muted">{f.city}</div>}
              </div>
              <Button size="sm" variant="outline-danger" onClick={() => handleRemove(f.provider_id)}>♥ Remove</Button>
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </div>
  )
}