import Link from 'next/link'
import { Tag } from './Tag'
import { heroExists } from './BlogCard'
import { TEMA_LABEL, type BlogPost, type BlogTema } from '@/lib/blog'
import { formatDateShort } from '@/lib/hronika'
import { optimizedSrc } from '@/lib/slike'

interface Props {
  /** Najnoviji tekstovi: prvi se prikazuje veliki, ostali u listi. */
  najnoviji: BlogPost[]
  /** Osnovni vodiči u redu „Za početak“. */
  zaPocetak: BlogPost[]
}

const href = (post: BlogPost) => `/${post.tema}/${post.slug}`

function Slika({ post, className }: { post: BlogPost; className: string }) {
  if (!heroExists(post.heroImage)) return <div className={className} />
  return (
    // Slika je ukrasna: naslov pored nje već kaže o čemu je tekst.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={optimizedSrc(post.heroImage!)} alt="" loading="lazy" decoding="async" className={className} />
  )
}

function Meta({ post }: { post: BlogPost }) {
  return (
    <p className="blog-pregled__meta">
      {post.published ? `${formatDateShort(post.published)} · ` : ''}
      {post.readTime} min čitanja
    </p>
  )
}

export function BlogPregled({ najnoviji, zaPocetak }: Props) {
  const [glavni, ...ostali] = najnoviji
  if (!glavni) return null

  return (
    <>
      <nav aria-label="Teme bloga" className="blog-filter-row blog-pregled__teme">
        {(Object.keys(TEMA_LABEL) as BlogTema[]).map((tema) => (
          <Link key={tema} href={`/blog?tab=${tema}`} className="blog-tab">
            {TEMA_LABEL[tema]}
          </Link>
        ))}
      </nav>

      <div className="blog-pregled">
        <Link href={href(glavni)} className="card card-interactive blog-pregled__glavni">
          <Slika post={glavni} className="blog-pregled__slika" />
          <div className="blog-pregled__telo">
            <Tag tema={glavni.tag} />
            <h3>{glavni.title}</h3>
            {glavni.opis && <p className="blog-pregled__opis">{glavni.opis}</p>}
            <Meta post={glavni} />
          </div>
        </Link>

        <div className="card blog-pregled__lista">
          {ostali.map((post) => (
            <Link key={post.slug} href={href(post)} className="feed-item blog-pregled__stavka">
              <Slika post={post} className="blog-pregled__slicica" />
              <div>
                <Tag tema={post.tag} />
                <h3>{post.title}</h3>
                <Meta post={post} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {zaPocetak.length > 0 && (
        <>
          <h3 className="micro-label blog-pregled__podnaslov">Za početak</h3>
          <div className="blog-pregled__pocetak">
            {zaPocetak.map((post) => (
              <Link key={post.slug} href={href(post)} className="card card-interactive">
                {post.title} <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
