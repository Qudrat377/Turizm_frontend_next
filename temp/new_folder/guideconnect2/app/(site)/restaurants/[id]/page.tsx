'use client'
import { useQuery } from '@tanstack/react-query'
import { restaurants as restSvc, menuItems } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Star, MapPin, Clock, Calendar,
  Leaf, Flame, Users, ChevronDown,
} from 'lucide-react'

const CAT_EMOJI: Record<string, string> = {
  appetizer:'🥗', main_course:'🍽', dessert:'🍰',
  drink:'🥤', soup:'🍜', bread:'🍞', grill:'🔥',
}

export default function RestaurantDetailPage({ params }: { params: { id: string } }) {
  const [date,   setDate]   = useState('')
  const [time,   setTime]   = useState('19:00')
  const [guests, setGuests] = useState(2)
  const [catTab, setCatTab] = useState('all')

  const { data, isLoading } = useQuery({
    queryKey: ['restaurant', params.id],
    queryFn:  () => restSvc.get(params.id).then(r => r.data),
  })

  const { data: menuData } = useQuery({
    queryKey: ['menu-items', params.id],
    queryFn:  () => menuItems.list({ restaurant_id: params.id, limit:50,
      is_available: true }).then(r => r.data),
    enabled: !!params.id,
  })

  if (isLoading) return (
    <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
      <div className="skel" style={{ height:300, borderRadius:20, marginBottom:32 }} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:32 }}>
        <div>
          {[1,2].map(i => (
            <div key={i} className="skel" style={{ height:100, borderRadius:14, marginBottom:14 }} />
          ))}
        </div>
        <div className="skel" style={{ height:340, borderRadius:18 }} />
      </div>
    </div>
  )

  if (!data) return (
    <div className="wrap" style={{ paddingTop:80, textAlign:'center' }}>
      <p style={{ fontSize:48, marginBottom:12 }}>🍽</p>
      <h2 style={{ fontFamily:'var(--font-display)', fontSize:24, color:'var(--text)', marginBottom:8 }}>
        Restaurant not found
      </h2>
      <Link href="/restaurants" style={{ color:'var(--gold)', textDecoration:'none', fontSize:14 }}>
        ← Back to Restaurants
      </Link>
    </div>
  )

  const r = data
  const allItems: any[] = menuData?.data || []
  const cats = ['all', ...Array.from(new Set(allItems.map((i:any) => i.category || 'other')))] as string[]
  const filtered = catTab === 'all' ? allItems : allItems.filter((i:any) => i.category === catTab)

  const TIMES = ['12:00','13:00','14:00','18:00','19:00','20:00','21:00']

  return (
    <div>
      {/* Hero */}
      <div style={{ position:'relative', height:340, overflow:'hidden', background:'var(--bg3)' }}>
        {r.image ? (
          <Image src={imgUrl('restaurant', r.image)!} alt={r.name} fill
            style={{ objectFit:'cover' }} priority />
        ) : (
          <div style={{ height:'100%', display:'flex', alignItems:'center',
            justifyContent:'center', fontSize:80 }}>🍽</div>
        )}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(to top, rgba(0,0,0,.8) 0%, rgba(0,0,0,.1) 55%)',
        }} />

        {/* Back */}
        <div className="wrap" style={{ position:'absolute', top:24, left:0, right:0, zIndex:2 }}>
          <Link href="/restaurants" style={{
            display:'inline-flex', alignItems:'center', gap:6,
            color:'rgba(255,255,255,.85)', textDecoration:'none', fontSize:13,
            background:'rgba(0,0,0,.35)', padding:'7px 14px', borderRadius:99,
            backdropFilter:'blur(8px)',
          }}>
            <ArrowLeft size={14} /> Back to Restaurants
          </Link>
        </div>

        <div className="wrap" style={{ position:'absolute', bottom:28, left:0, right:0, zIndex:2 }}>
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between',
            flexWrap:'wrap', gap:12 }}>
            <div>
              {r.price_range && (
                <span style={{
                  background:'rgba(0,0,0,.6)', color:'#fff', fontSize:12,
                  padding:'3px 10px', borderRadius:6, marginBottom:8, display:'inline-block',
                }}>{r.price_range}</span>
              )}
              <h1 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(22px,4vw,38px)',
                fontWeight:600, color:'#fff', marginBottom:8, lineHeight:1.1 }}>{r.name}</h1>
              <div style={{ display:'flex', flexWrap:'wrap', gap:14, alignItems:'center' }}>
                <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                  <Star size={13} fill="var(--gold)" color="var(--gold)" />
                  <span style={{ fontSize:14, fontWeight:600, color:'#fff' }}>
                    {r.rating.toFixed(1)}
                  </span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                  <MapPin size={13} color="rgba(255,255,255,.75)" />
                  <span style={{ fontSize:13, color:'rgba(255,255,255,.75)' }}>{r.address}</span>
                </div>
                {r.working_hours && (
                  <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                    <Clock size={13} color="rgba(255,255,255,.75)" />
                    <span style={{ fontSize:13, color:'rgba(255,255,255,.75)' }}>{r.working_hours}</span>
                  </div>
                )}
                {r.is_booking_available && (
                  <span style={{
                    background:'rgba(39,98,58,.8)', color:'#fff', fontSize:11,
                    fontWeight:600, padding:'3px 10px', borderRadius:99,
                  }}>Open Now</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="wrap" style={{ paddingTop:36, paddingBottom:80 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:32, alignItems:'start' }}
          className="grid grid-cols-1 lg:grid-cols-rest gap-8">

          {/* Left */}
          <div>
            {/* Description */}
            {r.description && (
              <div style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:16, padding:22, marginBottom:20,
              }}>
                <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.8 }}>{r.description}</p>
              </div>
            )}

            {/* Menu */}
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, overflow:'hidden',
            }}>
              <div style={{ padding:'18px 20px', borderBottom:'1px solid var(--border)' }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
                  fontWeight:600, color:'var(--text)', marginBottom:12 }}>Menu</h2>

                {/* Category filter */}
                {cats.length > 1 && (
                  <div style={{ display:'flex', gap:7, overflowX:'auto', paddingBottom:4 }}
                    className="no-scroll">
                    {cats.map(c => (
                      <button key={c} onClick={() => setCatTab(c)} style={{
                        flexShrink:0, padding:'5px 14px', borderRadius:99, fontSize:12,
                        fontWeight:500, cursor:'pointer', fontFamily:'var(--font-body)',
                        background: c===catTab ? 'var(--gold)' : 'var(--bg2)',
                        color: c===catTab ? '#000' : 'var(--text2)',
                        border:`1px solid ${c===catTab?'var(--gold)':'var(--border)'}`,
                        textTransform:'capitalize',
                      }}>
                        {CAT_EMOJI[c] || '🍽'} {c.replace('_',' ')}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ padding:16 }}>
                {allItems.length === 0 ? (
                  <div style={{ textAlign:'center', padding:'32px 0', color:'var(--text3)' }}>
                    <p style={{ fontSize:32, marginBottom:8 }}>📋</p>
                    <p style={{ fontSize:14 }}>Menu items will appear here</p>
                  </div>
                ) : (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filtered.map((item: any) => (
                      <div key={item.id} style={{
                        display:'flex', gap:12, padding:12,
                        border:'1px solid var(--border)', borderRadius:12,
                        background:'var(--bg2)', transition:'border-color .15s',
                      }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor='var(--gold)'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor='var(--border)'}
                      >
                        {/* Image */}
                        <div style={{ width:56, height:56, borderRadius:10, overflow:'hidden',
                          flexShrink:0, background:'var(--bg3)', position:'relative' }}>
                          {item.custom_image || item.image
                            ? <Image
                                src={imgUrl('menu-catalog', item.custom_image || item.image)!}
                                alt={item.custom_name || 'dish'}
                                fill style={{ objectFit:'cover' }} />
                            : <div style={{ width:'100%', height:'100%', display:'flex',
                                alignItems:'center', justifyContent:'center', fontSize:24 }}>
                                {CAT_EMOJI[item.category] || '🍽'}
                              </div>
                          }
                        </div>

                        {/* Info */}
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:'flex', justifyContent:'space-between',
                            alignItems:'flex-start', gap:4 }}>
                            <p style={{ fontSize:13, fontWeight:600, color:'var(--text)',
                              overflow:'hidden', textOverflow:'ellipsis',
                              display:'-webkit-box', WebkitLineClamp:2,
                              WebkitBoxOrient:'vertical' }}>
                              {item.custom_name || 'Menu Item'}
                            </p>
                            <div style={{ display:'flex', gap:3, flexShrink:0 }}>
                              {item.is_vegetarian && <span title="Vegetarian">🌱</span>}
                              {item.is_spicy      && <span title="Spicy">🌶️</span>}
                            </div>
                          </div>
                          <div style={{ display:'flex', alignItems:'center',
                            justifyContent:'space-between', marginTop:4 }}>
                            <span style={{ fontSize:14, fontWeight:700, color:'var(--gold)' }}>
                              {item.custom_price
                                ? money(item.custom_price)
                                : money(0)}
                            </span>
                            {item.preparation_time && (
                              <span style={{ fontSize:11, color:'var(--text3)' }}>
                                {item.preparation_time}min
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right — Book a table */}
          <div style={{ position:'sticky', top:84 }}>
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:20, overflow:'hidden', boxShadow:'0 8px 32px rgba(0,0,0,.1)',
            }}>
              <div style={{
                background:'linear-gradient(135deg, #1a3a2e 0%, #2C4A3E 100%)',
                padding:'18px 22px',
              }}>
                <h3 style={{ fontFamily:'var(--font-display)', fontSize:20,
                  fontWeight:600, color:'#fff', marginBottom:4 }}>
                  Reserve a Table
                </h3>
                <p style={{ fontSize:12, color:'rgba(255,255,255,.6)' }}>
                  Book your dining experience
                </p>
              </div>

              <div style={{ padding:20 }}>
                {r.is_booking_available ? (
                  <>
                    <div style={{ marginBottom:12 }}>
                      <label style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                        letterSpacing:'0.07em', color:'var(--text3)', display:'block', marginBottom:5 }}>
                        Date
                      </label>
                      <input type="date" value={date}
                        onChange={e => setDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="inp" style={{ fontSize:13, padding:'9px 10px' }} />
                    </div>

                    <div style={{ marginBottom:12 }}>
                      <label style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                        letterSpacing:'0.07em', color:'var(--text3)', display:'block', marginBottom:8 }}>
                        Available Times
                      </label>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
                        {TIMES.map(t => (
                          <button key={t} onClick={() => setTime(t)} style={{
                            padding:'8px', borderRadius:9, fontSize:12, fontWeight:500,
                            cursor:'pointer', fontFamily:'var(--font-body)',
                            border:'1px solid',
                            borderColor: time===t ? 'var(--gold)' : 'var(--border)',
                            background:  time===t ? 'rgba(201,162,0,.1)' : 'transparent',
                            color:       time===t ? 'var(--gold-dark)' : 'var(--text2)',
                          }}>{t}</button>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom:18 }}>
                      <label style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                        letterSpacing:'0.07em', color:'var(--text3)', display:'block', marginBottom:5 }}>
                        Guests
                      </label>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <button onClick={() => setGuests(g => Math.max(1, g-1))} style={{
                          width:34, height:34, borderRadius:9, border:'1px solid var(--border)',
                          background:'var(--bg2)', cursor:'pointer', fontSize:18,
                          display:'flex', alignItems:'center', justifyContent:'center',
                        }}>−</button>
                        <span style={{ flex:1, textAlign:'center', fontSize:16,
                          fontWeight:700, color:'var(--text)' }}>
                          {guests} {guests===1?'Guest':'Guests'}
                        </span>
                        <button onClick={() => setGuests(g => Math.min(12, g+1))} style={{
                          width:34, height:34, borderRadius:9, border:'1px solid var(--border)',
                          background:'var(--bg2)', cursor:'pointer', fontSize:18,
                          display:'flex', alignItems:'center', justifyContent:'center',
                        }}>+</button>
                      </div>
                    </div>

                    <button onClick={() => {
                      if (!date) { toast.error('Please select a date'); return }
                      toast.success(`Table reserved for ${guests} guests on ${date} at ${time}! 🎉`)
                    }} style={{
                      width:'100%', padding:'13px', borderRadius:12, fontSize:15,
                      fontWeight:700, border:'none', cursor:'pointer',
                      background:'var(--gold)', color:'#000', fontFamily:'var(--font-body)',
                    }}>
                      Book Table
                    </button>

                    <p style={{ fontSize:11, color:'var(--text3)', textAlign:'center', marginTop:10 }}>
                      Free cancellation up to 2 hours before
                    </p>
                  </>
                ) : (
                  <div style={{ textAlign:'center', padding:'20px 0' }}>
                    <p style={{ fontSize:32, marginBottom:8 }}>🔒</p>
                    <p style={{ fontSize:14, fontWeight:600, color:'var(--text)', marginBottom:4 }}>
                      Online booking unavailable
                    </p>
                    <p style={{ fontSize:13, color:'var(--text3)' }}>
                      Please call the restaurant directly
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
