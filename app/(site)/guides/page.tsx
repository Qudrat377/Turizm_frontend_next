'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { guides } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money, parseLangs } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Filter, Star, CheckCircle, ChevronRight, ChevronLeft, MapPin } from 'lucide-react'

const LANGS = ['English','Spanish','French','Italian','German','Japanese','Arabic','Russian']
const DAYS  = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday']

function Stars({ v }: { v: number }) {
  return (
    <span style={{ display:'inline-flex', gap:2 }}>
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={11}
          fill={i<=Math.round(v)?'var(--gold)':'none'}
          color={i<=Math.round(v)?'var(--gold)':'var(--border2)'} />
      ))}
    </span>
  )
}

function Skel() {
  return (
    <div style={{ border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
      <div className="skel" style={{ height:220 }} />
      <div style={{ padding:16 }}>
        <div className="skel" style={{ height:16, width:'55%', marginBottom:8 }} />
        <div className="skel" style={{ height:12, width:'80%', marginBottom:16 }} />
        <div className="skel" style={{ height:36 }} />
      </div>
    </div>
  )
}

export default function GuidesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [lang, setLang] = useState('')
  const [day, setDay] = useState('')
  const [minR, setMinR] = useState('')
  const [maxR, setMaxR] = useState('')
  const [showF, setShowF] = useState(true)
  const LIMIT = 6

  const { data, isLoading } = useQuery({
    queryKey: ['guides', page, search, lang, day, minR, maxR],
    queryFn:  () => guides.list({
      page, limit: LIMIT, is_active: true,
      ...(search && { search }),
      ...(lang   && { language: lang }),
      ...(day    && { available_day: day }),
      ...(minR   && { min_rate: Number(minR) }),
      ...(maxR   && { max_rate: Number(maxR) }),
    }).then(r => r.data),
  })

  const items: any[] = data?.data || []
  const meta  = data?.meta
  const pages = meta?.total_pages || 1

  return (
    <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
      {/* Header */}
      <nav style={{ fontSize:12, color:'var(--text3)', marginBottom:14 }}>
        <Link href="/" style={{ color:'var(--text3)', textDecoration:'none' }}>Home</Link>
        {' › '}
        <span style={{ color:'var(--text)' }}>Local Guides</span>
      </nav>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between',
        flexWrap:'wrap', gap:16, marginBottom:28 }}>
        <div>
          <h1 className="display" style={{ fontSize:'clamp(28px,5vw,48px)', color:'var(--text)', marginBottom:6 }}>
            Find Your Perfect Local Guide
          </h1>
          <p style={{ fontSize:14, color:'var(--text3)', maxWidth:500 }}>
            Connect with passionate locals who will show you the heart of their city.
          </p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:13, color:'var(--text3)' }}>
            <span style={{ color:'var(--text)', fontWeight:700 }}>{meta?.total || 0}</span> guides found
          </span>
          <span style={{ fontSize:12, color:'var(--text3)', display:'flex', alignItems:'center', gap:4 }}>
            <CheckCircle size={12} color="#27623A" /> Free cancellation
          </span>
        </div>
      </div>

      {/* Search bar */}
      <div style={{ display:'flex', gap:10, marginBottom:24, flexWrap:'wrap' }}>
        <div style={{
          display:'flex', alignItems:'center', gap:10, flex:'1 1 260px',
          background:'var(--surface)', border:'1px solid var(--border)',
          borderRadius:12, padding:'0 14px', boxShadow:'var(--shadow-sm)',
        }}>
          <Search size={15} color="var(--text3)" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search guides by name or specialty…"
            style={{
              flex:1, background:'transparent', border:'none', outline:'none',
              fontSize:14, color:'var(--text)', padding:'11px 0',
              fontFamily:'var(--font-body)',
            }}
          />
        </div>
        <button
          onClick={() => setShowF(!showF)}
          style={{
            display:'flex', alignItems:'center', gap:8,
            background: showF ? 'rgba(201,162,0,.12)' : 'var(--surface)',
            border: showF ? '1px solid rgba(201,162,0,.4)' : '1px solid var(--border)',
            color: showF ? 'var(--gold-dark)' : 'var(--text2)',
            borderRadius:12, padding:'0 18px', cursor:'pointer', fontSize:14, fontWeight:500,
            fontFamily:'var(--font-body)',
          }}>
          <Filter size={14} /> Filters
        </button>
      </div>

      <div style={{ display:'flex', gap:28, alignItems:'flex-start' }}>
        {/* Sidebar */}
        {showF && (
          <aside style={{
            width:220, flexShrink:0,
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:16, padding:20,
            position:'sticky', top:84,
          }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <h3 style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>Filters</h3>
              <button onClick={() => { setLang(''); setDay(''); setMinR(''); setMaxR(''); setPage(1) }}
                style={{ fontSize:12, color:'var(--gold)', background:'none', border:'none',
                  cursor:'pointer', fontFamily:'var(--font-body)' }}>
                Reset All
              </button>
            </div>

            {/* Language */}
            <div style={{ marginBottom:20 }}>
              <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.07em', textTransform:'uppercase',
                color:'var(--text3)', marginBottom:10 }}>Languages</p>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {LANGS.map(l => (
                  <label key={l} style={{ display:'flex', alignItems:'center', gap:8,
                    cursor:'pointer', fontSize:13, color:'var(--text2)' }}>
                    <input type="radio" name="lang" value={l}
                      checked={lang === l}
                      onChange={() => { setLang(lang === l ? '' : l); setPage(1) }}
                      style={{ accentColor:'var(--gold)' }} />
                    {l}
                  </label>
                ))}
              </div>
            </div>

            {/* Price range */}
            <div style={{ marginBottom:20 }}>
              <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.07em', textTransform:'uppercase',
                color:'var(--text3)', marginBottom:10 }}>Price Range (per day)</p>
              <div style={{ display:'flex', gap:8 }}>
                <input value={minR} onChange={e => setMinR(e.target.value)}
                  placeholder="Min" className="inp" style={{ fontSize:13, padding:'8px 10px' }} />
                <input value={maxR} onChange={e => setMaxR(e.target.value)}
                  placeholder="Max" className="inp" style={{ fontSize:13, padding:'8px 10px' }} />
              </div>
            </div>

            {/* Day */}
            <div style={{ marginBottom:20 }}>
              <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.07em', textTransform:'uppercase',
                color:'var(--text3)', marginBottom:10 }}>Available Day</p>
              <select value={day} onChange={e => { setDay(e.target.value); setPage(1) }}
                className="inp" style={{ fontSize:13, padding:'8px 10px' }}>
                <option value="">Any day</option>
                {DAYS.map(d => (
                  <option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>
                ))}
              </select>
            </div>

            <button onClick={() => setPage(1)} className="btn btn-gold"
              style={{ width:'100%', padding:'10px', fontSize:13 }}>
              Apply Filters
            </button>
          </aside>
        )}

        {/* Grid */}
        <div style={{ flex:1, minWidth:0 }}>
          {isLoading ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:18 }}>
              {[1,2,3,4,5,6].map(i => <Skel key={i} />)}
            </div>
          ) : items.length === 0 ? (
            <div style={{ textAlign:'center', padding:'80px 0', color:'var(--text3)' }}>
              <p style={{ fontSize:32, marginBottom:12 }}>🔍</p>
              <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>No guides found</p>
              <p style={{ fontSize:14 }}>Try adjusting your filters or search term.</p>
            </div>
          ) : (
            <>
              <p style={{ fontSize:13, color:'var(--text3)', marginBottom:16 }}>
                Showing <strong style={{ color:'var(--text)' }}>{items.length}</strong> of {meta?.total} local guides
              </p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:18 }}>
                {items.map((g, idx) => {
                  const langs = parseLangs(g.languages)
                  return (
                    <div key={g.id} className="card" style={{ cursor:'default' }}>
                      <div style={{ position:'relative', height:220, overflow:'hidden' }}>
                        {g.photo
                          ? <Image src={imgUrl('guide', g.photo)!} alt={g.name}
                              fill style={{ objectFit:'cover' }} />
                          : <div style={{ height:'100%', background:'var(--bg3)',
                              display:'flex', alignItems:'center', justifyContent:'center',
                              fontSize:40 }}>👤</div>
                        }
                        <div style={{
                          position:'absolute', inset:0,
                          background:'linear-gradient(to top, rgba(0,0,0,.65) 0%, transparent 55%)',
                        }} />
                        <span style={{
                          position:'absolute', top:10, left:10,
                          background:'rgba(255,255,255,.92)', color:'#222',
                          fontSize:11, fontWeight:600, padding:'3px 8px', borderRadius:6,
                          display:'flex', alignItems:'center', gap:4,
                        }}>
                          <CheckCircle size={10} color="#27623A" /> VERIFIED
                        </span>
                        <div style={{ position:'absolute', bottom:10, left:10, right:10 }}>
                          <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                            {langs.slice(0,3).map((l: string) => (
                              <span key={l} style={{
                                fontSize:10, fontWeight:500, padding:'2px 7px', borderRadius:5,
                                background:'rgba(255,255,255,.18)', color:'#fff',
                                backdropFilter:'blur(4px)',
                              }}>{l}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div style={{ padding:'14px 16px 16px' }}>
                        <div style={{ display:'flex', justifyContent:'space-between',
                          alignItems:'flex-start', marginBottom:4 }}>
                          <div>
                            <h3 style={{ fontFamily:'var(--font-display)', fontSize:17,
                              fontWeight:600, color:'var(--text)', marginBottom:2 }}>{g.name}</h3>
                            <Stars v={g.rating} />
                          </div>
                          {g.daily_rate && (
                            <div style={{ textAlign:'right', flexShrink:0, marginLeft:8 }}>
                              <p style={{ fontSize:10, color:'var(--text3)', textTransform:'uppercase' }}>Starting at</p>
                              <p style={{ fontSize:16, fontWeight:700, color:'var(--gold)' }}>
                                {money(g.daily_rate)}<span style={{ fontSize:11, fontWeight:400 }}>/hr</span>
                              </p>
                            </div>
                          )}
                        </div>
                        <p style={{ fontSize:12, color:'var(--text3)', marginTop:8, marginBottom:12,
                          display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                          {g.bio}
                        </p>
                        <Link href={`/guides/${g.id}`} className="btn btn-gold"
                          style={{ width:'100%', fontSize:13, padding:'9px' }}>
                          View Profile
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display:'flex', justifyContent:'center', alignItems:'center',
                  gap:8, marginTop:40 }}>
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                    className="btn btn-outline"
                    style={{ padding:'8px 12px', opacity: page===1 ? 0.4 : 1 }}>
                    <ChevronLeft size={15} />
                  </button>
                  {Array.from({ length: pages }, (_, i) => i+1).map(p => (
                    <button key={p} onClick={() => setPage(p)}
                      style={{
                        width:36, height:36, borderRadius:10, border:'1px solid',
                        borderColor: p===page ? 'var(--gold)' : 'var(--border)',
                        background: p===page ? 'var(--gold)' : 'transparent',
                        color: p===page ? '#000' : 'var(--text2)',
                        fontWeight: p===page ? 700 : 400, fontSize:13,
                        cursor:'pointer', fontFamily:'var(--font-body)',
                      }}>
                      {p}
                    </button>
                  ))}
                  <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages}
                    className="btn btn-outline"
                    style={{ padding:'8px 12px', opacity: page===pages ? 0.4 : 1 }}>
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
