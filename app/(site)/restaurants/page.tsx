'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { restaurants as restSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Star, MapPin, Clock, ChevronLeft, ChevronRight } from 'lucide-react'

const CATS = ['All','Italian','Japanese','Street Food','Fine Dining','Cafes','Desserts']
const PRICES = ['$','$$','$$$','$$$$']

export default function RestaurantsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch]   = useState('')
  const [price, setPrice]     = useState('')
  const [catActive, setCat]   = useState('All')
  const [minRating, setMinRating] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['restaurants', page, search, price, minRating],
    queryFn:  () => restSvc.list({
      page, limit:6,
      ...(search    && { search }),
      ...(price     && { price_range: price }),
      ...(minRating && { min_rating: Number(minRating) }),
    }).then(r => r.data),
  })

  const items: any[] = data?.data || []
  const meta = data?.meta
  const pages = meta?.total_pages || 1

  return (
    <div>
      {/* Header */}
      <div className="wrap" style={{ paddingTop:48, paddingBottom:12 }}>
        <h1 className="display" style={{ fontSize:'clamp(28px,5vw,52px)',
          color:'var(--text)', marginBottom:8 }}>
          Discover Local Flavors
        </h1>
        <p style={{ fontSize:15, color:'var(--text2)', marginBottom:28 }}>
          From hidden street food gems to world-class fine dining.
        </p>

        {/* Search */}
        <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
          <div style={{
            display:'flex', alignItems:'center', gap:10, flex:'1 1 280px',
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:12, padding:'0 14px',
          }}>
            <Search size={15} color="var(--text3)" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search restaurants, cuisines or locations…"
              style={{ flex:1, background:'transparent', border:'none', outline:'none',
                fontSize:14, color:'var(--text)', padding:'12px 0',
                fontFamily:'var(--font-body)' }} />
          </div>
          <button className="btn btn-gold"
            style={{ borderRadius:12, padding:'12px 24px', fontSize:14 }}>
            Find Restaurants
          </button>
        </div>

        {/* Category pills */}
        <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:4 }}
          className="no-scroll">
          {CATS.map(c => (
            <button key={c} onClick={() => { setCat(c); setPage(1) }}
              style={{
                flexShrink:0, padding:'7px 18px', borderRadius:99, fontSize:13,
                fontWeight:500, cursor:'pointer', fontFamily:'var(--font-body)',
                background:c===catActive?'var(--gold)':'var(--bg2)',
                color:c===catActive?'#000':'var(--text2)',
                border:'1px solid', borderColor:c===catActive?'var(--gold)':'var(--border)',
                transition:'all .15s',
              }}>
              {c}
            </button>
          ))}
          <select value={price} onChange={e => { setPrice(e.target.value); setPage(1) }}
            style={{
              flexShrink:0, padding:'7px 12px', borderRadius:99, fontSize:12,
              background:'var(--bg2)', border:'1px solid var(--border)',
              color:'var(--text2)', cursor:'pointer', fontFamily:'var(--font-body)', outline:'none',
            }}>
            <option value="">Price</option>
            {PRICES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      {/* Featured hero (first restaurant) */}
      {items[0] && !isLoading && (
        <div className="wrap" style={{ paddingTop:24, marginBottom:8 }}>
          <div style={{
            position:'relative', height:220, borderRadius:20, overflow:'hidden',
            background:'var(--bg3)',
          }}>
            {items[0].image && (
              <Image src={imgUrl('restaurant', items[0].image)!} alt={items[0].name}
                fill style={{ objectFit:'cover' }} />
            )}
            <div className="grad-left" style={{ position:'absolute', inset:0 }} />
            <div style={{
              position:'absolute', inset:0, padding:'28px 36px',
              display:'flex', flexDirection:'column', justifyContent:'flex-end',
              maxWidth:520,
            }}>
              <span className="tag" style={{
                background:'var(--gold)', color:'#000', fontSize:11,
                fontWeight:700, marginBottom:10, border:'none', width:'fit-content',
              }}>Chef's Choice 2024</span>
              <h2 className="display" style={{ fontSize:26, color:'#fff',
                marginBottom:8, lineHeight:1.2 }}>{items[0].name}</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,.75)', marginBottom:16,
                display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                {items[0].description || 'An extraordinary dining experience awaits you.'}
              </p>
              <div style={{ display:'flex', gap:10 }}>
                <Link href={`/restaurants/${items[0].id}`} className="btn btn-gold"
                  style={{ fontSize:13, padding:'9px 18px' }}>Explore Menu</Link>
                <Link href={`/restaurants/${items[0].id}`} className="btn"
                  style={{ fontSize:13, padding:'9px 18px',
                    background:'rgba(255,255,255,.15)', color:'#fff',
                    border:'1px solid rgba(255,255,255,.3)', borderRadius:'var(--r-md)' }}>
                  Watch Story
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="wrap" style={{ paddingTop:32, paddingBottom:80 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
            fontWeight:600, color:'var(--text)' }}>Popular Restaurants</h2>
          <p style={{ fontSize:13, color:'var(--text3)' }}>
            {meta && `Showing ${meta.total} results`}
          </p>
        </div>

        {isLoading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
                <div className="skel" style={{ height:190 }} />
                <div style={{ padding:16 }}>
                  <div className="skel" style={{ height:15, width:'65%', marginBottom:8 }} />
                  <div className="skel" style={{ height:12, width:'45%', marginBottom:12 }} />
                  <div className="skel" style={{ height:36 }} />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 0', color:'var(--text3)' }}>
            <p style={{ fontSize:32, marginBottom:12 }}>🍽</p>
            <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>No restaurants found</p>
            <p style={{ fontSize:14 }}>Try adjusting your filters.</p>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
            {items.map(r => (
              <div key={r.id} className="card">
                <div style={{ position:'relative', height:190, overflow:'hidden' }}>
                  {r.image
                    ? <Image src={imgUrl('restaurant', r.image)!} alt={r.name}
                        fill style={{ objectFit:'cover' }} />
                    : <div style={{ height:'100%', background:'var(--bg3)',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:40 }}>🍽</div>
                  }
                  <div style={{ position:'absolute', inset:0,
                    background:'linear-gradient(to top, rgba(0,0,0,.55) 0%, transparent 55%)' }} />
                  {r.price_range && (
                    <span style={{
                      position:'absolute', top:10, left:10,
                      background:'rgba(0,0,0,.7)', color:'#fff',
                      fontSize:11, fontWeight:600, padding:'3px 8px', borderRadius:6,
                    }}>{r.price_range}</span>
                  )}
                  {!r.is_booking_available && (
                    <span className="tag tag-red" style={{ position:'absolute', top:10, right:10, fontSize:10 }}>
                      Closed
                    </span>
                  )}
                  <div style={{ position:'absolute', bottom:10, left:10,
                    display:'flex', alignItems:'center', gap:5 }}>
                    <Star size={11} fill="var(--gold)" color="var(--gold)" />
                    <span style={{ fontSize:12, color:'#fff', fontWeight:600 }}>{r.rating.toFixed(1)}</span>
                  </div>
                </div>
                <div style={{ padding:'14px 16px 16px' }}>
                  <h3 style={{ fontFamily:'var(--font-display)', fontSize:18, fontWeight:600,
                    color:'var(--text)', marginBottom:4, overflow:'hidden',
                    textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.name}</h3>
                  <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:10 }}>
                    <MapPin size={12} color="var(--text3)" />
                    <span style={{ fontSize:12, color:'var(--text3)', overflow:'hidden',
                      textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.address}</span>
                  </div>
                  {r.working_hours && (
                    <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:10 }}>
                      <Clock size={12} color="var(--text3)" />
                      <span style={{ fontSize:12, color:'var(--text3)' }}>{r.working_hours}</span>
                    </div>
                  )}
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
            ))}
          </div>
        )}

        {pages > 1 && (
          <div style={{ display:'flex', justifyContent:'center', gap:8, marginTop:40 }}>
            <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
              className="btn btn-outline" style={{ padding:'8px 12px', opacity:page===1?0.4:1 }}>
              <ChevronLeft size={15} />
            </button>
            {Array.from({length:pages},(_,i)=>i+1).map(p => (
              <button key={p} onClick={() => setPage(p)} style={{
                width:36, height:36, borderRadius:10, border:'1px solid',
                borderColor:p===page?'var(--gold)':'var(--border)',
                background:p===page?'var(--gold)':'transparent',
                color:p===page?'#000':'var(--text2)',
                fontSize:13, cursor:'pointer', fontFamily:'var(--font-body)',
              }}>{p}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(pages,p+1))} disabled={page===pages}
              className="btn btn-outline" style={{ padding:'8px 12px', opacity:page===pages?0.4:1 }}>
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
