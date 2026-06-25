'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { hotels as hotelSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Star, MapPin, Heart, ChevronLeft, ChevronRight, Filter } from 'lucide-react'

function Skel() {
  return (
    <div style={{ border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
      <div className="skel" style={{ height:200 }} />
      <div style={{ padding:16 }}>
        <div className="skel" style={{ height:15, width:'60%', marginBottom:8 }} />
        <div className="skel" style={{ height:12, width:'40%', marginBottom:12 }} />
        <div className="skel" style={{ height:36 }} />
      </div>
    </div>
  )
}

export default function HotelsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch]   = useState('')
  const [minStars, setMinStars] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minRating, setMinRating] = useState('')
  const [showF, setShowF] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['hotels', page, search, minStars, maxPrice, minRating],
    queryFn:  () => hotelSvc.list({
      page, limit:6,
      ...(search    && { search }),
      ...(minStars  && { min_stars: Number(minStars) }),
      ...(maxPrice  && { max_price: Number(maxPrice) }),
      ...(minRating && { min_rating: Number(minRating) }),
    }).then(r => r.data),
  })

  const items: any[] = data?.data || []
  const meta = data?.meta
  const pages = meta?.total_pages || 1

  return (
    <div>
      {/* Hero */}
      <div style={{
        background:'linear-gradient(135deg, var(--bg2) 0%, var(--bg3) 100%)',
        padding:'72px 0 52px', textAlign:'center',
      }}>
        <div className="wrap">
          <p style={{ fontSize:13, fontWeight:600, color:'var(--gold)',
            textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:12 }}>
            Over 1,300 properties available
          </p>
          <h1 className="display" style={{ fontSize:'clamp(28px,5vw,52px)', color:'var(--text)',
            marginBottom:14, lineHeight:1.1 }}>
            Find your perfect stay<br />anywhere in the world.
          </h1>
          <p style={{ fontSize:15, color:'var(--text2)', maxWidth:480, margin:'0 auto 36px',
            lineHeight:1.7 }}>
            From luxury resorts to cozy boutique hotels, discover accommodations that match your style.
          </p>

          {/* Search */}
          <div style={{
            display:'flex', gap:10, maxWidth:600, margin:'0 auto',
            flexWrap:'wrap', justifyContent:'center',
          }}>
            <div style={{
              display:'flex', alignItems:'center', gap:10, flex:'1 1 260px',
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:12, padding:'0 14px', boxShadow:'var(--shadow-sm)',
            }}>
              <Search size={15} color="var(--text3)" />
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                placeholder="Location or hotel name…"
                style={{
                  flex:1, background:'transparent', border:'none', outline:'none',
                  fontSize:14, color:'var(--text)', padding:'12px 0',
                  fontFamily:'var(--font-body)',
                }}
              />
            </div>
            <button
              onClick={() => setShowF(!showF)}
              className="btn btn-outline"
              style={{ borderRadius:12, padding:'0 20px', gap:8, fontSize:14 }}>
              <Filter size={14} /> Filters
            </button>
            <button className="btn btn-gold"
              style={{ borderRadius:12, padding:'12px 24px', fontSize:14 }}>
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
        {/* Filter row */}
        {showF && (
          <div style={{
            display:'flex', flexWrap:'wrap', gap:12, padding:'18px 20px',
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:14, marginBottom:24,
          }}>
            {[
              {
                label:'Min Stars', el:(
                  <select value={minStars}
                    onChange={e => { setMinStars(e.target.value); setPage(1) }}
                    className="inp" style={{ fontSize:13, padding:'8px 10px', width:100 }}>
                    <option value="">Any</option>
                    {[1,2,3,4,5].map(s => <option key={s} value={s}>{s}★+</option>)}
                  </select>
                )
              },
              {
                label:'Max Price/Night', el:(
                  <input value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
                    placeholder="e.g. 500" className="inp"
                    style={{ fontSize:13, padding:'8px 10px', width:120 }} />
                )
              },
              {
                label:'Min Rating', el:(
                  <select value={minRating}
                    onChange={e => { setMinRating(e.target.value); setPage(1) }}
                    className="inp" style={{ fontSize:13, padding:'8px 10px', width:100 }}>
                    <option value="">Any</option>
                    {[4.5,4,3.5,3].map(r => <option key={r} value={r}>{r}+</option>)}
                  </select>
                )
              },
            ].map(({ label, el }) => (
              <div key={label}>
                <p style={{ fontSize:11, color:'var(--text3)', marginBottom:4 }}>{label}</p>
                {el}
              </div>
            ))}
          </div>
        )}

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <p style={{ fontSize:13, color:'var(--text2)' }}>
            Showing <strong style={{ color:'var(--text)' }}>{items.length}</strong>
            {meta && ` of ${meta.total}`} hotels
          </p>
          <select className="inp" style={{ fontSize:13, padding:'8px 12px', width:'auto' }}>
            <option>Sort: Recommended</option>
            <option>Price: Low → High</option>
            <option>Price: High → Low</option>
            <option>Top Rated</option>
          </select>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
            {[1,2,3,4,5,6].map(i => <Skel key={i} />)}
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 0', color:'var(--text3)' }}>
            <p style={{ fontSize:32, marginBottom:12 }}>🏨</p>
            <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>No hotels found</p>
            <p style={{ fontSize:14 }}>Try adjusting your search criteria.</p>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
            {items.map(h => (
              <div key={h.id} className="card">
                <div style={{ position:'relative', height:200, overflow:'hidden' }}>
                  {h.image
                    ? <Image src={imgUrl('hotel', h.image)!} alt={h.name} fill
                        style={{ objectFit:'cover' }} />
                    : <div style={{ height:'100%', background:'var(--bg3)',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:40 }}>🏨</div>
                  }
                  <button style={{
                    position:'absolute', top:10, right:10, width:32, height:32, borderRadius:8,
                    background:'rgba(255,255,255,.92)', border:'none', cursor:'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    <Heart size={14} color="#888" />
                  </button>
                  {h.stars && (
                    <div style={{
                      position:'absolute', top:10, left:10,
                      display:'flex', gap:2,
                    }}>
                      {Array.from({ length: h.stars }).map((_: unknown, i: number) => (
                        <Star key={i} size={11} fill="var(--gold)" color="var(--gold)" />
                      ))}
                    </div>
                  )}
                  <div style={{
                    position:'absolute', bottom:10, left:10,
                    background:'rgba(0,0,0,.65)', color:'#fff',
                    fontSize:11, fontWeight:600, padding:'3px 8px', borderRadius:6,
                    display:'flex', alignItems:'center', gap:4,
                  }}>
                    <Star size={10} fill="#fff" color="#fff" />
                    {h.rating.toFixed(1)}
                  </div>
                </div>
                <div style={{ padding:'14px 16px 16px' }}>
                  <h3 style={{ fontFamily:'var(--font-display)', fontSize:18, fontWeight:600,
                    color:'var(--text)', marginBottom:4, overflow:'hidden',
                    textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{h.name}</h3>
                  <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:8 }}>
                    <MapPin size={12} color="var(--text3)" />
                    <span style={{ fontSize:12, color:'var(--text3)', overflow:'hidden',
                      textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{h.address}</span>
                  </div>
                  {h.description && (
                    <p style={{ fontSize:12, color:'var(--text3)', marginBottom:10,
                      display:'-webkit-box', WebkitLineClamp:2,
                      WebkitBoxOrient:'vertical', overflow:'hidden' }}>{h.description}</p>
                  )}
                  {h.amenities && (
                    <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:12 }}>
                      {h.amenities.split(',').slice(0,3).map((a: string) => (
                        <span key={a} className="tag tag-dark" style={{ fontSize:10 }}>
                          {a.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    {h.price_per_night && (
                      <div>
                        <span style={{ fontSize:20, fontWeight:700, color:'var(--gold)' }}>
                          {money(h.price_per_night)}
                        </span>
                        <span style={{ fontSize:12, color:'var(--text3)' }}>/night</span>
                      </div>
                    )}
                    <Link href={`/hotels/${h.id}`} className="btn btn-gold"
                      style={{ fontSize:12, padding:'8px 16px' }}>
                      Book Now →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:8, marginTop:40 }}>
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
                fontWeight:p===page?700:400, fontSize:13, cursor:'pointer',
                fontFamily:'var(--font-body)',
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
