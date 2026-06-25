'use client'
import { useQuery } from '@tanstack/react-query'
import { hotels as hotelSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Star, MapPin, Phone, Globe,
  Wifi, Calendar, Users, Shield, CheckCircle,
} from 'lucide-react'

export default function HotelDetailPage({ params }: { params: { id: string } }) {
  const [checkin,  setCheckin]  = useState('')
  const [checkout, setCheckout] = useState('')
  const [guests,   setGuests]   = useState(2)

  const { data, isLoading } = useQuery({
    queryKey: ['hotel', params.id],
    queryFn:  () => hotelSvc.get(params.id).then(r => r.data),
  })

  if (isLoading) return (
    <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
      <div className="skel" style={{ height:320, borderRadius:20, marginBottom:32 }} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:32 }}>
        <div>
          {[1,2,3].map(i => (
            <div key={i} className="skel" style={{ height:80, borderRadius:14, marginBottom:14 }} />
          ))}
        </div>
        <div className="skel" style={{ height:380, borderRadius:18 }} />
      </div>
    </div>
  )

  if (!data) return (
    <div className="wrap" style={{ paddingTop:80, textAlign:'center' }}>
      <p style={{ fontSize:48, marginBottom:12 }}>🏨</p>
      <h2 style={{ fontFamily:'var(--font-display)', fontSize:24, color:'var(--text)', marginBottom:8 }}>
        Hotel not found
      </h2>
      <Link href="/hotels" style={{ color:'var(--gold)', textDecoration:'none', fontSize:14 }}>
        ← Back to Hotels
      </Link>
    </div>
  )

  const h = data
  const amenities = h.amenities
    ? h.amenities.split(',').map((a: string) => a.trim()).filter(Boolean)
    : []

  const nights = checkin && checkout
    ? Math.max(0, Math.round((new Date(checkout).getTime() - new Date(checkin).getTime()) / 86400000))
    : 0
  const total = h.price_per_night ? h.price_per_night * nights * guests : 0

  return (
    <div>
      {/* Hero */}
      <div style={{ position:'relative', height:380, overflow:'hidden', background:'var(--bg3)' }}>
        {h.image ? (
          <Image src={imgUrl('hotel', h.image)!} alt={h.name} fill
            style={{ objectFit:'cover' }} priority />
        ) : (
          <div style={{ height:'100%', display:'flex', alignItems:'center',
            justifyContent:'center', fontSize:80 }}>🏨</div>
        )}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(to top, rgba(0,0,0,.75) 0%, rgba(0,0,0,.1) 60%)',
        }} />

        {/* Back button */}
        <div className="wrap" style={{ position:'absolute', top:24, left:0, right:0, zIndex:2 }}>
          <Link href="/hotels" style={{
            display:'inline-flex', alignItems:'center', gap:6,
            color:'rgba(255,255,255,.85)', textDecoration:'none', fontSize:13,
            background:'rgba(0,0,0,.35)', padding:'7px 14px', borderRadius:99,
            backdropFilter:'blur(8px)', transition:'all .15s',
          }}>
            <ArrowLeft size={14} /> Back to Hotels
          </Link>
        </div>

        {/* Hotel info on hero */}
        <div className="wrap" style={{ position:'absolute', bottom:28, left:0, right:0, zIndex:2 }}>
          <div style={{ display:'flex', alignItems:'flex-end', gap:16, flexWrap:'wrap' }}>
            <div>
              {h.stars && (
                <div style={{ display:'flex', gap:3, marginBottom:8 }}>
                  {Array.from({ length: h.stars }).map((_: any, i: number) => (
                    <Star key={i} size={14} fill="var(--gold)" color="var(--gold)" />
                  ))}
                </div>
              )}
              <h1 style={{
                fontFamily:'var(--font-display)', fontSize:'clamp(24px,4vw,40px)',
                fontWeight:600, color:'#fff', marginBottom:6, lineHeight:1.1,
              }}>{h.name}</h1>
              <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                <MapPin size={14} color="rgba(255,255,255,.75)" />
                <span style={{ fontSize:14, color:'rgba(255,255,255,.75)' }}>{h.address}</span>
              </div>
            </div>
            <div style={{ marginLeft:'auto' }}>
              <div style={{
                background:'rgba(255,255,255,.15)', backdropFilter:'blur(12px)',
                border:'1px solid rgba(255,255,255,.25)', borderRadius:14,
                padding:'12px 20px', textAlign:'right',
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:5, justifyContent:'flex-end' }}>
                  <Star size={13} fill="var(--gold)" color="var(--gold)" />
                  <span style={{ fontSize:16, fontWeight:700, color:'#fff' }}>
                    {h.rating.toFixed(1)}
                  </span>
                </div>
                {h.price_per_night && (
                  <div style={{ marginTop:4 }}>
                    <span style={{ fontFamily:'var(--font-display)', fontSize:22,
                      fontWeight:700, color:'var(--gold)' }}>
                      {money(h.price_per_night)}
                    </span>
                    <span style={{ fontSize:12, color:'rgba(255,255,255,.7)' }}>/night</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:36, alignItems:'start' }}
          className="grid grid-cols-1 lg:grid-cols-hotel gap-9">

          {/* Left */}
          <div>
            {/* Description */}
            {h.description && (
              <div style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:16, padding:24, marginBottom:20,
              }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
                  fontWeight:600, color:'var(--text)', marginBottom:12 }}>About this hotel</h2>
                <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.8 }}>
                  {h.description}
                </p>
              </div>
            )}

            {/* Amenities */}
            {amenities.length > 0 && (
              <div style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:16, padding:24, marginBottom:20,
              }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
                  fontWeight:600, color:'var(--text)', marginBottom:16 }}>Amenities</h2>
                <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
                  {amenities.map((a: string) => (
                    <div key={a} style={{
                      display:'flex', alignItems:'center', gap:7,
                      padding:'8px 14px', borderRadius:99,
                      background:'var(--bg2)', border:'1px solid var(--border)',
                    }}>
                      <CheckCircle size={13} color="var(--gold)" />
                      <span style={{ fontSize:13, color:'var(--text2)' }}>{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact */}
            {(h.phone || h.website) && (
              <div style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:16, padding:24, marginBottom:20,
              }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
                  fontWeight:600, color:'var(--text)', marginBottom:16 }}>Contact</h2>
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {h.phone && (
                    <a href={`tel:${h.phone}`} style={{
                      display:'flex', alignItems:'center', gap:10,
                      fontSize:14, color:'var(--text2)', textDecoration:'none',
                    }}>
                      <div style={{ width:36, height:36, borderRadius:10,
                        background:'rgba(201,162,0,.1)', display:'flex',
                        alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <Phone size={15} color="var(--gold)" />
                      </div>
                      {h.phone}
                    </a>
                  )}
                  {h.website && (
                    <a href={h.website} target="_blank" rel="noreferrer" style={{
                      display:'flex', alignItems:'center', gap:10,
                      fontSize:14, color:'var(--gold)', textDecoration:'none',
                    }}>
                      <div style={{ width:36, height:36, borderRadius:10,
                        background:'rgba(201,162,0,.1)', display:'flex',
                        alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <Globe size={15} color="var(--gold)" />
                      </div>
                      {h.website}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Trust badges */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
              {[
                { icon:Shield,   t:'Safe Payment',      d:'100% secure booking' },
                { icon:CheckCircle, t:'Free Cancellation', d:'Within 24 hours' },
                { icon:Users,    t:'24/7 Support',      d:'Always here to help' },
              ].map(({ icon:Icon, t, d }) => (
                <div key={t} style={{
                  background:'var(--surface)', border:'1px solid var(--border)',
                  borderRadius:14, padding:'14px 16px', textAlign:'center',
                }}>
                  <Icon size={20} color="var(--gold)" style={{ margin:'0 auto 8px' }} />
                  <p style={{ fontSize:12, fontWeight:600, color:'var(--text)', marginBottom:2 }}>{t}</p>
                  <p style={{ fontSize:11, color:'var(--text3)' }}>{d}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Booking card */}
          <div style={{ position:'sticky', top:84 }}>
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:20, overflow:'hidden', boxShadow:'0 8px 32px rgba(0,0,0,.1)',
            }}>
              {/* Header */}
              <div style={{
                background:'linear-gradient(135deg, #1a3a2e 0%, #2C4A3E 100%)',
                padding:'18px 22px',
              }}>
                {h.price_per_night ? (
                  <>
                    <p style={{ fontSize:12, color:'rgba(255,255,255,.6)', marginBottom:4 }}>
                      Starting from
                    </p>
                    <div style={{ display:'flex', alignItems:'flex-end', gap:4 }}>
                      <span style={{ fontFamily:'var(--font-display)', fontSize:32,
                        fontWeight:700, color:'var(--gold)' }}>
                        {money(h.price_per_night)}
                      </span>
                      <span style={{ fontSize:13, color:'rgba(255,255,255,.6)',
                        marginBottom:5 }}>/night</span>
                    </div>
                  </>
                ) : (
                  <p style={{ fontSize:16, fontWeight:600, color:'#fff' }}>
                    Contact for pricing
                  </p>
                )}
              </div>

              <div style={{ padding:20 }}>
                {/* Dates */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:12 }}>
                  <div>
                    <label style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                      letterSpacing:'0.07em', color:'var(--text3)', display:'block', marginBottom:5 }}>
                      Check-in
                    </label>
                    <input type="date" value={checkin}
                      onChange={e => setCheckin(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="inp" style={{ fontSize:13, padding:'9px 10px' }} />
                  </div>
                  <div>
                    <label style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                      letterSpacing:'0.07em', color:'var(--text3)', display:'block', marginBottom:5 }}>
                      Check-out
                    </label>
                    <input type="date" value={checkout}
                      onChange={e => setCheckout(e.target.value)}
                      min={checkin || new Date().toISOString().split('T')[0]}
                      className="inp" style={{ fontSize:13, padding:'9px 10px' }} />
                  </div>
                </div>

                {/* Guests */}
                <div style={{ marginBottom:16 }}>
                  <label style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                    letterSpacing:'0.07em', color:'var(--text3)', display:'block', marginBottom:5 }}>
                    Guests
                  </label>
                  <select value={guests} onChange={e => setGuests(Number(e.target.value))}
                    className="inp" style={{ fontSize:13, padding:'9px 10px' }}>
                    {[1,2,3,4,5,6].map(n => (
                      <option key={n} value={n}>{n} Guest{n>1?'s':''}</option>
                    ))}
                  </select>
                </div>

                {/* Price breakdown */}
                {nights > 0 && h.price_per_night && (
                  <div style={{
                    background:'var(--bg2)', borderRadius:12, padding:'12px 14px',
                    marginBottom:16, display:'flex', flexDirection:'column', gap:6,
                  }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:13 }}>
                      <span style={{ color:'var(--text2)' }}>
                        {money(h.price_per_night)} × {nights} night{nights>1?'s':''} × {guests} guest{guests>1?'s':''}
                      </span>
                      <span style={{ fontWeight:600, color:'var(--text)' }}>{money(total)}</span>
                    </div>
                    <div style={{ height:1, background:'var(--border)' }} />
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:15, fontWeight:700 }}>
                      <span style={{ color:'var(--text)' }}>Total</span>
                      <span style={{ color:'var(--gold)' }}>{money(total)}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    if (!checkin || !checkout) {
                      toast.error('Please select check-in and check-out dates')
                      return
                    }
                    toast.success('Booking request sent! We will contact you shortly.')
                  }}
                  style={{
                    width:'100%', padding:'13px', borderRadius:12, fontSize:15,
                    fontWeight:700, border:'none', cursor:'pointer',
                    background:'var(--gold)', color:'#000', fontFamily:'var(--font-body)',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                  }}>
                  <Calendar size={16} />
                  Book Now
                </button>

                <p style={{ fontSize:11, color:'var(--text3)', textAlign:'center', marginTop:10 }}>
                  You won't be charged yet • Free cancellation within 24h
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
