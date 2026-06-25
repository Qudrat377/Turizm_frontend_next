'use client'
import { useQuery } from '@tanstack/react-query'
import { guides, hotels, restaurants, events } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money, shortDate, parseLangs, cut } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import {
  Search, MapPin, ArrowRight, Star, ChevronRight,
  Shield, Clock, Users, Compass, Calendar,
  UtensilsCrossed, Hotel, Bus, Heart,
} from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

/* ── Shared img component ─────────────────────────────────── */
function Img({ src, alt, style }: { src?: string|null; alt: string; style?: React.CSSProperties }) {
  if (!src) return (
    <div style={{
      ...style, background:'var(--bg3)',
      display:'flex', alignItems:'center', justifyContent:'center',
    }}>
      <span style={{ fontSize:28 }}>🖼</span>
    </div>
  )
  return (
    <Image
      src={src} alt={alt}
      fill={!style?.width}
      width={style?.width ? Number(style.width) : undefined}
      height={style?.height ? Number(style.height) : undefined}
      style={{ objectFit:'cover', ...style }}
      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
    />
  )
}

/* ── Stars ────────────────────────────────────────────────── */
function Stars({ v, size = 12 }: { v: number; size?: number }) {
  return (
    <span className="stars">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={size}
          className={i <= Math.round(v) ? 'star-on' : 'star-off'}
          fill={i <= Math.round(v) ? 'var(--gold)' : 'none'} />
      ))}
    </span>
  )
}

/* ── Skeleton card ───────────────────────────────────────── */
function SkelCard() {
  return (
    <div style={{ border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
      <div className="skel" style={{ height:200 }} />
      <div style={{ padding:16 }}>
        <div className="skel" style={{ height:16, width:'60%', marginBottom:8 }} />
        <div className="skel" style={{ height:12, width:'80%', marginBottom:12 }} />
        <div className="skel" style={{ height:36, width:'100%' }} />
      </div>
    </div>
  )
}

/* ── Guide Card ─────────────────────────────────────────── */
function GuideCard({ g, i }: { g: any; i: number }) {
  const langs = parseLangs(g.languages)
  return (
    <div className={`card anim-fade-up stagger-${Math.min(i+1,4)}`}
      style={{ position:'relative' }}>
      <div style={{ position:'relative', height:220, overflow:'hidden' }}>
        <Img src={imgUrl('guide', g.photo)} alt={g.name} />
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(to top, rgba(0,0,0,.7) 0%, transparent 50%)',
        }} />
        <div style={{
          position:'absolute', top:12, left:12,
          display:'flex', gap:4, flexWrap:'wrap',
        }}>
          {langs.slice(0,3).map((l: string) => (
            <span key={l} className="tag tag-white" style={{ fontSize:11, padding:'2px 8px' }}>{l}</span>
          ))}
        </div>
        <div style={{ position:'absolute', bottom:12, left:12, right:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <Stars v={g.rating} size={11} />
            <span style={{ fontSize:12, color:'#fff', fontWeight:600 }}>{g.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>
      <div style={{ padding:'14px 16px 16px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
          <h3 style={{ fontFamily:'var(--font-display)', fontSize:18, fontWeight:600, color:'var(--text)' }}>
            {g.name}
          </h3>
          {g.daily_rate && (
            <div style={{ textAlign:'right', flexShrink:0, marginLeft:8 }}>
              <p style={{ fontSize:10, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.05em' }}>From</p>
              <p style={{ fontSize:16, fontWeight:700, color:'var(--gold)' }}>{money(g.daily_rate)}</p>
            </div>
          )}
        </div>
        <p style={{ fontSize:13, color:'var(--text3)', marginBottom:12 }}>
          {g.years_of_experience}y experience
        </p>
        <Link href={`/guides/${g.id}`} className="btn btn-outline"
          style={{ width:'100%', fontSize:13, padding:'9px' }}>
          View Profile
        </Link>
      </div>
    </div>
  )
}

/* ── Hotel Card ─────────────────────────────────────────── */
function HotelCard({ h, i }: { h: any; i: number }) {
  return (
    <div className={`card anim-fade-up stagger-${Math.min(i+1,4)}`}>
      <div style={{ position:'relative', height:190, overflow:'hidden' }}>
        <Img src={imgUrl('hotel', h.image)} alt={h.name} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(0,0,0,.5) 0%, transparent 55%)' }} />
        <button style={{
          position:'absolute', top:10, right:10, width:32, height:32, borderRadius:8,
          background:'rgba(255,255,255,.9)', border:'none', cursor:'pointer',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <Heart size={14} color="#666" />
        </button>
        {h.stars && (
          <div style={{ position:'absolute', top:10, left:10 }}>
            <Stars v={h.stars} size={11} />
          </div>
        )}
      </div>
      <div style={{ padding:'14px 16px 16px' }}>
        <h3 style={{ fontFamily:'var(--font-display)', fontSize:17, fontWeight:600,
          color:'var(--text)', marginBottom:4, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
          {h.name}
        </h3>
        <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:10 }}>
          <MapPin size={12} color="var(--text3)" />
          <span style={{ fontSize:12, color:'var(--text3)',
            whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{h.address}</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          {h.price_per_night && (
            <div>
              <span style={{ fontSize:18, fontWeight:700, color:'var(--gold)' }}>{money(h.price_per_night)}</span>
              <span style={{ fontSize:12, color:'var(--text3)' }}>/night</span>
            </div>
          )}
          <Link href={`/hotels/${h.id}`} className="btn btn-gold"
            style={{ fontSize:12, padding:'7px 14px' }}>
            Book Now
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ── Restaurant Card ────────────────────────────────────── */
function RestCard({ r, i }: { r: any; i: number }) {
  return (
    <div className={`card anim-fade-up stagger-${Math.min(i+1,4)}`}>
      <div style={{ position:'relative', height:180, overflow:'hidden' }}>
        <Img src={imgUrl('restaurant', r.image)} alt={r.name} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(0,0,0,.55) 0%, transparent 50%)' }} />
        {r.price_range && (
          <span className="tag tag-dark" style={{
            position:'absolute', top:10, left:10, fontSize:11,
            background:'rgba(0,0,0,.7)', color:'#fff', border:'none',
          }}>{r.price_range}</span>
        )}
        <div style={{ position:'absolute', bottom:10, left:10 }}>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <Stars v={r.rating} size={11} />
            <span style={{ fontSize:12, color:'#fff', fontWeight:600 }}>{r.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>
      <div style={{ padding:'14px 16px 16px' }}>
        <h3 style={{ fontFamily:'var(--font-display)', fontSize:17, fontWeight:600,
          color:'var(--text)', marginBottom:4,
          whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{r.name}</h3>
        <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:12 }}>
          <MapPin size={12} color="var(--text3)" />
          <span style={{ fontSize:12, color:'var(--text3)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {r.address}
          </span>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <Link href={`/restaurants/${r.id}`} className="btn btn-outline"
            style={{ flex:1, fontSize:12, padding:'8px' }}>View Menu</Link>
          {r.is_booking_available && (
            <Link href={`/restaurants/${r.id}`} className="btn btn-gold"
              style={{ flex:1, fontSize:12, padding:'8px' }}>Book Table</Link>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Event Card ─────────────────────────────────────────── */
function EventCard({ e }: { e: any }) {
  const d = new Date(e.start_date)
  return (
    <div className="card" style={{ display:'flex', flexDirection:'row', gap:0 }}>
      <div style={{
        width:72, flexShrink:0, background:'var(--gold)',
        display:'flex', flexDirection:'column', alignItems:'center',
        justifyContent:'center', padding:'12px 0',
      }}>
        <span style={{ fontSize:11, fontWeight:600, color:'rgba(0,0,0,.6)',
          textTransform:'uppercase', letterSpacing:'0.05em' }}>
          {d.toLocaleString('en', { month:'short' })}
        </span>
        <span style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:700,
          color:'#000', lineHeight:1 }}>{d.getDate()}</span>
      </div>
      <div style={{ padding:'14px 16px', flex:1, minWidth:0 }}>
        <h4 style={{ fontWeight:600, fontSize:14, color:'var(--text)',
          marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {e.title}
        </h4>
        {e.location && (
          <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:4 }}>
            <MapPin size={11} color="var(--text3)" />
            <span style={{ fontSize:12, color:'var(--text3)', overflow:'hidden',
              textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.location}</span>
          </div>
        )}
        <p style={{ fontSize:12, fontWeight:700, color:'var(--gold)' }}>
          {e.price === 0 ? 'Free Entry' : `From ${money(e.price)}`}
        </p>
      </div>
      <div style={{ padding:'14px 14px 14px 0', display:'flex', alignItems:'center' }}>
        <Link href={`/events/${e.id}`} className="btn btn-gold"
          style={{ fontSize:12, padding:'7px 12px', borderRadius:8 }}>
          Tickets
        </Link>
      </div>
    </div>
  )
}

/* ── Main Homepage ──────────────────────────────────────── */
export default function Home() {
  const [q, setQ] = useState('')
  const router = useRouter()

  const { data: gData, isLoading: gLoad } = useQuery({
    queryKey:['home-guides'],
    queryFn: () => guides.list({ limit:4, is_active:true }).then(r => r.data),
  })
  const { data: hData, isLoading: hLoad } = useQuery({
    queryKey:['home-hotels'],
    queryFn: () => hotels.list({ limit:4, is_active:true }).then(r => r.data),
  })
  const { data: rData, isLoading: rLoad } = useQuery({
    queryKey:['home-restaurants'],
    queryFn: () => restaurants.list({ limit:4 }).then(r => r.data),
  })
  const { data: eData, isLoading: eLoad } = useQuery({
    queryKey:['home-events'],
    queryFn: () => events.list({ limit:5, status:'published', order:'asc' }).then(r => r.data),
  })

  const gs: any[] = gData?.data || []
  const hs: any[] = hData?.data || []
  const rs: any[] = rData?.data || []
  const es: any[] = eData?.data || []

  const CATS = [
    { label:'Guides',      href:'/guides',      icon:Compass,         col:'#3B82F6' },
    { label:'Hotels',      href:'/hotels',      icon:Hotel,           col:'#8B5CF6' },
    { label:'Cuisine',     href:'/restaurants', icon:UtensilsCrossed, col:'#F59E0B' },
    { label:'Events',      href:'/events',      icon:Calendar,        col:'#10B981' },
    { label:'Transport',   href:'/transport',   icon:Bus,             col:'#EF4444' },
    { label:'Favorites',   href:'/profile',     icon:Heart,           col:'#EC4899' },
  ]

  return (
    <div>
      {/* ── HERO ──────────────────────────────────────────────── */}
      <section style={{
        position:'relative', minHeight:'88vh',
        display:'flex', alignItems:'center', overflow:'hidden',
        background:'linear-gradient(135deg, var(--bg) 0%, var(--bg2) 40%, var(--bg3) 100%)',
      }}>
        {/* Decorative bg elements */}
        <div style={{
          position:'absolute', top:-80, right:-80, width:500, height:500,
          borderRadius:'50%', background:'radial-gradient(circle, rgba(201,162,0,.12) 0%, transparent 70%)',
          pointerEvents:'none',
        }} />
        <div style={{
          position:'absolute', bottom:-60, left:-60, width:350, height:350,
          borderRadius:'50%', background:'radial-gradient(circle, rgba(44,74,62,.1) 0%, transparent 70%)',
          pointerEvents:'none',
        }} />

        {/* Right image */}
        <div style={{
          position:'absolute', right:0, top:0, bottom:0, width:'45%',
          pointerEvents:'none',
        }} className="hidden lg:block">
          <div style={{
            position:'relative', width:'100%', height:'100%',
            borderRadius:'40px 0 0 40px', overflow:'hidden',
          }}>
            <Image
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80"
              alt="Travel"
              fill
              style={{ objectFit:'cover', opacity:.35 }}
              priority
            />
            <div style={{ position:'absolute', inset:0,
              background:'linear-gradient(to right, var(--bg) 0%, transparent 30%)' }} />

            {/* Floating card */}
            <div className="anim-fade-up" style={{
              position:'absolute', bottom:80, left:40,
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, padding:'12px 16px',
              boxShadow:'var(--shadow-lg)', display:'flex', alignItems:'center', gap:12,
              minWidth:220,
            }}>
              <div style={{ width:42, height:42, borderRadius:10, overflow:'hidden', flexShrink:0 }}>
                <Image
                  src="https://images.unsplash.com/photo-1534430480872-3498386e7856?w=80"
                  alt="dest"
                  width={42} height={42}
                  style={{ objectFit:'cover' }}
                />
              </div>
              <div>
                <p style={{ fontWeight:600, fontSize:13, color:'var(--text)' }}>Positano, Italy</p>
                <p style={{ fontSize:11, color:'var(--text3)' }}>Top destination this summer</p>
              </div>
              <ArrowRight size={14} color="var(--gold)" />
            </div>
          </div>
        </div>

        {/* Hero text */}
        <div className="wrap" style={{ position:'relative', zIndex:2, paddingTop:40, paddingBottom:60 }}>
          <div style={{ maxWidth:600 }}>
            {/* Badge */}
            <div className="anim-fade-in tag tag-gold" style={{ marginBottom:24, display:'inline-flex' }}>
              <Star size={12} fill="var(--gold)" />
              Most Trusted Platform 2024
            </div>

            <h1 className="anim-fade-up display"
              style={{ fontSize:'clamp(42px,6vw,72px)', color:'var(--text)', marginBottom:8, lineHeight:1.05 }}>
              Connect with
            </h1>
            <h1 className="anim-fade-up stagger-1 display-italic"
              style={{ fontSize:'clamp(42px,6vw,72px)', color:'var(--gold)', marginBottom:8, lineHeight:1.05 }}>
              Local Soul
            </h1>
            <h1 className="anim-fade-up stagger-2 display"
              style={{ fontSize:'clamp(42px,6vw,72px)', color:'var(--text)', marginBottom:28, lineHeight:1.05 }}>
              Wherever You Go.
            </h1>

            <p className="anim-fade-up stagger-3"
              style={{ fontSize:17, color:'var(--text2)', maxWidth:460, marginBottom:36, lineHeight:1.7 }}>
              Discover curated experiences, hand-picked hotels, and local experts who turn
              every journey into a lifelong memory.
            </p>

            {/* Search bar */}
            <div className="anim-fade-up stagger-4" style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              <div style={{
                display:'flex', alignItems:'center', gap:10,
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:14, padding:'0 16px', flex:'1 1 240px',
                boxShadow:'var(--shadow-md)',
              }}>
                <MapPin size={16} color="var(--text3)" style={{ flexShrink:0 }} />
                <input
                  value={q} onChange={e => setQ(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && router.push(`/guides?search=${q}`)}
                  placeholder="Where are you going?"
                  style={{
                    flex:1, background:'transparent', border:'none', outline:'none',
                    fontSize:14, color:'var(--text)', padding:'13px 0',
                    fontFamily:'var(--font-body)',
                  }}
                />
              </div>
              <button
                onClick={() => router.push(`/guides?search=${q}`)}
                className="btn btn-gold"
                style={{ borderRadius:14, padding:'13px 26px', fontSize:15, boxShadow:'var(--shadow-md)' }}>
                <Search size={16} />
                Search
              </button>
            </div>

            {/* Social proof */}
            <div className="anim-fade-in" style={{ display:'flex', alignItems:'center', gap:10, marginTop:24 }}>
              <div style={{ display:'flex' }}>
                {['#60A5FA','#F472B6','#34D399','#A78BFA'].map((c,i) => (
                  <div key={i} style={{
                    width:28, height:28, borderRadius:'50%',
                    background:c, border:'2px solid var(--bg)',
                    marginLeft: i ? -8 : 0,
                  }} />
                ))}
              </div>
              <p style={{ fontSize:13, color:'var(--text2)' }}>
                <strong style={{ color:'var(--text)' }}>25,000+</strong> travelers booked this week
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────────────── */}
      <section className="wrap" style={{ marginTop:-24, position:'relative', zIndex:3 }}>
        <div style={{
          background:'var(--surface)',
          border:'1px solid var(--border)',
          borderRadius:20,
          padding:'20px 24px',
          boxShadow:'var(--shadow-md)',
          display:'grid',
          gridTemplateColumns:'repeat(6,1fr)',
          gap:8,
        }} className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {CATS.map(({ label, href, icon:Icon, col }) => (
            <Link key={label} href={href} style={{
              display:'flex', flexDirection:'column', alignItems:'center',
              gap:8, padding:'12px 8px', borderRadius:12, textDecoration:'none',
              border:'1px solid transparent',
              transition:'all 0.18s',
            }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = `${col}10`
                ;(e.currentTarget as HTMLElement).style.borderColor = `${col}30`
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = 'transparent'
                ;(e.currentTarget as HTMLElement).style.borderColor = 'transparent'
              }}
            >
              <div style={{
                width:40, height:40, borderRadius:10,
                background:`${col}18`,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <Icon size={18} color={col} strokeWidth={1.8} />
              </div>
              <span style={{ fontSize:12, fontWeight:500, color:'var(--text2)' }}>{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── TOP GUIDES ────────────────────────────────────────── */}
      <section className="wrap" style={{ marginTop:72 }}>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:32 }}>
          <div>
            <h2 className="display" style={{ fontSize:'clamp(26px,4vw,40px)', color:'var(--text)', marginBottom:6 }}>
              Our Top Local Experts
            </h2>
            <p style={{ fontSize:14, color:'var(--text3)' }}>
              Meet the guides who know the hidden stories of every street.
            </p>
          </div>
          <Link href="/guides" style={{
            display:'flex', alignItems:'center', gap:4, fontSize:13, fontWeight:600,
            color:'var(--gold)', textDecoration:'none', whiteSpace:'nowrap', flexShrink:0,
          }}
            onMouseEnter={e => (e.currentTarget.style.gap = '8px')}
            onMouseLeave={e => (e.currentTarget.style.gap = '4px')}>
            View all guides <ChevronRight size={15} />
          </Link>
        </div>

        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',
          gap:20,
        }}>
          {gLoad
            ? [1,2,3,4].map(i => <SkelCard key={i} />)
            : gs.length > 0
              ? gs.map((g, i) => <GuideCard key={g.id} g={g} i={i} />)
              : (
                <div style={{
                  gridColumn:'1/-1', textAlign:'center', padding:'60px 0',
                  color:'var(--text3)', fontSize:15,
                }}>
                  No guides found yet. <Link href="/auth/register" style={{ color:'var(--gold)' }}>Become a guide →</Link>
                </div>
              )
          }
        </div>
      </section>

      {/* ── HOTELS + RESTAURANTS ──────────────────────────────── */}
      <section className="wrap" style={{ marginTop:80 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:60 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-14">

          {/* Hotels */}
          <div>
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:28 }}>
              <div>
                <h2 className="display" style={{ fontSize:28, color:'var(--text)', marginBottom:4 }}>
                  Stay in Style
                </h2>
                <p style={{ fontSize:13, color:'var(--text3)' }}>Hand-picked accommodations for ultimate comfort.</p>
              </div>
              <Link href="/hotels" style={{ fontSize:12, fontWeight:600, color:'var(--gold)',
                textDecoration:'none', flexShrink:0 }}>Discover hotels →</Link>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {hLoad
                ? [1,2].map(i => <SkelCard key={i} />)
                : hs.slice(0,2).map((h, i) => <HotelCard key={h.id} h={h} i={i} />)
              }
            </div>
          </div>

          {/* Restaurants */}
          <div>
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:28 }}>
              <div>
                <h2 className="display" style={{ fontSize:28, color:'var(--text)', marginBottom:4 }}>
                  Authentic Flavors
                </h2>
                <p style={{ fontSize:13, color:'var(--text3)' }}>Tastes that define the city's unique culinary soul.</p>
              </div>
              <Link href="/restaurants" style={{ fontSize:12, fontWeight:600, color:'var(--gold)',
                textDecoration:'none', flexShrink:0 }}>Find a table →</Link>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {rLoad
                ? [1,2].map(i => <SkelCard key={i} />)
                : rs.slice(0,2).map((r, i) => <RestCard key={r.id} r={r} i={i} />)
              }
            </div>
          </div>
        </div>
      </section>

      {/* ── EVENTS ────────────────────────────────────────────── */}
      <section className="wrap" style={{ marginTop:80 }}>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:32 }}>
          <div>
            <h2 className="display" style={{ fontSize:'clamp(26px,4vw,40px)', color:'var(--text)', marginBottom:6 }}>
              Upcoming Festivals
            </h2>
            <p style={{ fontSize:14, color:'var(--text3)' }}>Cultural events you shouldn't miss this month.</p>
          </div>
          <Link href="/events" style={{ fontSize:13, fontWeight:600, color:'var(--gold)',
            textDecoration:'none', flexShrink:0 }}>View all events →</Link>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:14 }}>
          {eLoad
            ? [1,2,3].map(i => (
                <div key={i} style={{ height:80, border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>
                  <div className="skel" style={{ height:'100%' }} />
                </div>
              ))
            : es.slice(0,3).map(e => <EventCard key={e.id} e={e} />)
          }
        </div>
      </section>

      {/* ── TRANSIT CTA ───────────────────────────────────────── */}
      <section className="wrap" style={{ marginTop:80 }}>
        <div style={{
          background:'linear-gradient(135deg, var(--accent) 0%, #1a3a2e 100%)',
          borderRadius:28, padding:'52px 56px',
          display:'grid', gridTemplateColumns:'1fr auto', gap:48, alignItems:'center',
          position:'relative', overflow:'hidden',
        }} className="grid grid-cols-1 lg:grid-cols-2">
          <div style={{
            position:'absolute', top:-60, right:200, width:300, height:300, borderRadius:'50%',
            background:'rgba(255,255,255,.04)', pointerEvents:'none',
          }} />
          <div>
            <span className="tag" style={{
              background:'rgba(245,200,66,.2)', color:' var(--gold-light)',
              border:'1px solid rgba(245,200,66,.3)', marginBottom:20, fontSize:12,
            }}>
              Support & Logistics
            </span>
            <h2 className="display" style={{ fontSize:'clamp(24px,3.5vw,40px)', color:'#fff', marginBottom:14, lineHeight:1.15 }}>
              Seamless Transit &<br />Local Assistance
            </h2>
            <p style={{ fontSize:14, color:'rgba(255,255,255,.65)', marginBottom:32, maxWidth:420, lineHeight:1.7 }}>
              We've gathered all the essential links for your safe and easy travel across the city.
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
              {[
                { t:'Airport Shuttles', d:'Reliable transfers to/from international terminals.', link:'Check Times →' },
                { t:'Taxi Services', d:'24/7 verified taxi fleets with English support.', link:'+44 (0)20 7946 0808' },
                { t:'Train Stations', d:'Intercity and high-speed rail network guides.', link:'View Map' },
                { t:'24h Help Desk', d:'Our concierge team is available around the clock.', link:'Live Chat' },
              ].map(({ t, d, link }) => (
                <div key={t}>
                  <p style={{ fontWeight:600, fontSize:13, color:'#fff', marginBottom:4 }}>{t}</p>
                  <p style={{ fontSize:12, color:'rgba(255,255,255,.55)', marginBottom:6, lineHeight:1.5 }}>{d}</p>
                  <Link href="/transport" style={{ fontSize:12, color:'var(--gold-light)',
                    fontWeight:600, textDecoration:'none' }}>{link}</Link>
                </div>
              ))}
            </div>
          </div>
          <Link href="/transport" className="btn btn-gold"
            style={{ justifySelf:'center', padding:'14px 28px', fontSize:15, borderRadius:14,
              boxShadow:'0 8px 24px rgba(201,162,0,.4)', flexShrink:0 }}>
            View Transport Info <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── TRUST ─────────────────────────────────────────────── */}
      <section className="wrap" style={{ marginTop:80, marginBottom:16 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:20 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon:Shield,  t:'Safe & Secure',       d:'All guides are verified and background checked.' },
            { icon:Clock,   t:'24h Support',          d:'Our concierge team is available around the clock.' },
            { icon:Users,   t:'25,000+ Travelers',    d:'Trusted by tens of thousands worldwide.' },
          ].map(({ icon:Icon, t, d }) => (
            <div key={t} style={{
              display:'flex', alignItems:'flex-start', gap:16, padding:'24px',
              background:'var(--surface)', border:'1px solid var(--border)', borderRadius:18,
            }}>
              <div style={{
                width:44, height:44, borderRadius:12,
                background:'rgba(201,162,0,.1)', flexShrink:0,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <Icon size={20} color="var(--gold)" />
              </div>
              <div>
                <p style={{ fontWeight:600, fontSize:15, color:'var(--text)', marginBottom:4 }}>{t}</p>
                <p style={{ fontSize:13, color:'var(--text3)', lineHeight:1.6 }}>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
