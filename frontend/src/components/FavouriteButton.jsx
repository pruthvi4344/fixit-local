// Owner: Deep
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from 'react-bootstrap'
import client from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

// The ♥ button on a provider's profile. Click once to save, click again to remove.
export default function FavouriteButton({ providerId }) {
  const { user, isProvider } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isFavourite, setIsFavourite] = useState(false)

  // When the profile opens, ask the server whether this provider is already saved.
  useEffect(() => {
    if (!user || isProvider) return
    client
      .get(`/reviews/favourites/${providerId}/`)
      .then((res) => setIsFavourite(res.data.is_favourite))
      .catch(() => {})
  }, [providerId, user, isProvider])

  if (isProvider) return null // providers don't save favourites

  const handleClick = () => {
    // Guests log in first, then come back here.
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    client.post(`/reviews/favourites/${providerId}/`).then((res) => setIsFavourite(res.data.is_favourite))
  }

  return (
    <Button
      variant={isFavourite ? 'danger' : 'outline-danger'}
      className="w-100 mt-2"
      onClick={handleClick}
      aria-pressed={isFavourite}
    >
      {isFavourite ? '♥ Saved to favourites' : '♡ Save to favourites'}
    </Button>
  )
}