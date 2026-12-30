import { useState } from 'react'
import './ProfileImage.css'

function ProfileImage({ className = '' }) {
  const [hasError, setHasError] = useState(false)
  const imageClassName = `profile-image ${className}`.trim()

  if (hasError) {
    return (
      <span
        aria-label="Hiwot Tulu profile picture unavailable"
        className={`${imageClassName} profile-image-fallback`}
        role="img"
      >
        HT
      </span>
    )
  }

  return (
    <img
      alt="Hiwot Tulu profile picture"
      className={imageClassName}
      onError={() => setHasError(true)}
      src="/profile.jpg"
    />
  )
}

export default ProfileImage
