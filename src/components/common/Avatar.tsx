import { useState } from "react"

type AvatarProps = {
  imageUrl?: string | null
  name?: string | null
  alt?: string
  className?: string
  imageClassName?: string
}

export function resolveProfileImageUrl(value?: string | null): string | null {
  const trimmed = value?.trim()

  if (!trimmed) return null

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("blob:")) {
    return trimmed
  }

  return `/${trimmed.replace(/^\/+/, "")}`
}

function initialsFor(name?: string | null): string {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? []

  return (
    words
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  )
}

export function Avatar({
  imageUrl,
  name,
  alt = "",
  className = "",
  imageClassName = "",
}: AvatarProps) {
  const resolvedUrl = resolveProfileImageUrl(imageUrl)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  const showImage = Boolean(resolvedUrl && resolvedUrl !== failedUrl)

  return (
    <span
      className={`relative isolate flex shrink-0 items-center justify-center overflow-hidden ${className}`}
    >
      {showImage ? (
        <img
          src={resolvedUrl ?? undefined}
          alt={alt}
          className={`absolute inset-0 h-full w-full object-cover ${imageClassName}`}
          onError={() => setFailedUrl(resolvedUrl)}
        />
      ) : (
        <span aria-hidden={alt ? undefined : true}>{initialsFor(name)}</span>
      )}
    </span>
  )
}
