import Link from 'next/link'
import { Tag, type TagTema } from './Tag'

interface Props {
  href: string
  title: string
  description?: string
  meta: string
  tag: TagTema
  imageSrc?: string | null
  imageAlt?: string
  placeholderBg?: string
}

export function EditorialFeaturedCard({
  href,
  title,
  description,
  meta,
  tag,
  imageSrc,
  imageAlt,
  placeholderBg = 'var(--surface-soft)',
}: Props) {
  return (
    <Link
      href={href}
      className="card card-interactive"
      style={{
        display: 'block',
        overflow: 'hidden',
        textDecoration: 'none',
      }}
    >
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt={imageAlt ?? title}
          style={{
            width: '100%',
            aspectRatio: '16/9',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            aspectRatio: '16/9',
            background: placeholderBg,
          }}
        />
      )}

      <div style={{ padding: '24px 28px 28px' }}>
        <div style={{ marginBottom: '14px' }}>
          <Tag tema={tag} />
        </div>
        <h3
          style={{
            fontSize: 'clamp(22px, 2.8vw, 28px)',
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            marginBottom: '12px',
          }}
        >
          {title}
        </h3>
        {description ? (
          <p
            style={{
              fontSize: '15px',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              marginBottom: '18px',
            }}
          >
            {description}
          </p>
        ) : null}
        <p className="micro-label" style={{ marginBottom: 0 }}>
          {meta}
        </p>
      </div>
    </Link>
  )
}
