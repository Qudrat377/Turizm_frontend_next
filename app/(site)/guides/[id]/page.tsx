'use client'
import { useQuery, useMutation } from '@tanstack/react-query'
import { guides as guideSvc, bookings } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money, parseLangs, dateStr } from '@/lib/utils'
import { useAuth } from '@/store/auth'
import { useState } from 'react'
import toast from 'react-hot-toast'
import Image from 'next/image'
import Link from 'next/link'
import {
  Star, CheckCircle, ArrowLeft, Calendar, Clock,
  Users, Loader2, Shield, MessageCircle,
} from 'lucide-react'

function Stars({ v, size=13 }: { v:number; size?:number }) {
  return (
    <span style={{ display:'inline-flex', gap:2 }}>
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={size}
          fill={i<=Math.round(v)?'var(--gold)':'none'}
          color={i<=Math.round(v)?'var(--gold)':'var(--border2)'} />
      ))}
    </span>
  )
}

export default function GuideDetail({ params }: { params: { id: string } }) {
  const { ok } = useAuth()
  const [date, setDate]   = useState('')
  const [days, setDays]   = useState(1)
  const [notes, setNotes] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['guide', params.id],
    queryFn:  () => guideSvc.get(params.id).then(r => r.data),
  })

  const book = useMutation({
    mutationFn: () => bookings.create({ guide_id: params.id, tour_date: date, days, notes }),
    onSuccess:  () => toast.success('Booking confirmed! 🎉'),
    onError:    (e: any) => toast.error(e?.response?.data?.detail || 'Booking failed'),
  })

  if (isLoading) return (
    <div className="wrap" style={{ paddingTop:60, paddingBottom:80 }}>
      <div className="skel" style={{ height:280, borderRadius:20, marginBottom:40 }} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:40 }}>
        <div>
          {[1,2,3].map(i => <div key={i} className="skel" style={{ height:100, borderRadius:14, marginBottom:16 }} />)}
        </div>
        <div className="skel" style={{ height:380, borderRadius:18 }} />
      </div>
    </div>
  )

  if (!data) return (
    <div className="wrap" style={{ paddingTop:80, textAlign:'center' }}>
      <p style={{ fontSize:16, color:'var(--text3)' }}>Guide not found.</p>
      <Link href="/guides" className="btn btn-outline" style={{ marginTop:16 }}>← Back to Guides</Link>
    </div>
  )

  const g     = data
  const langs = parseLangs(g.languages)
  const avDays= parseLangs(g.available_days)
  const total = (g.daily_rate || 0) * days

  return (
    <div>
      {/* Banner */}
      <div style={{
        position:'relative', height:320, overflow:'hidden',
        background:'linear-gradient(135deg, #1a3a2e 0%, #2C4A3E 100%)',
      }}>
        {g.photo && (
          <Image src={imgUrl('guide', g.photo)!} alt={g.name} fill
            style={{ objectFit:'cover', opacity:.25, mixBlendMode:'luminosity' }} />
        )}
        <div style={{ position:'absolute', inset:0,
          background:'linear-gradient(to top, rgba(0,0,0,.7) 0%, transparent 60%)' }} />

        {/* Back */}
        <div className="wrap" style={{ position:'relative', zIndex:2, paddingTop:28 }}>
          <Link href="/guides" style={{
            display:'inline-flex', alignItems:'center', gap:6,
            color:'rgba(255,255,255,.7)', textDecoration:'none', fontSize:13,
            transition:'color .15s',
          }}
            onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,.7)')}>
            <ArrowLeft size={14} /> Back to Guides
          </Link>
        </div>

        {/* Guide info overlay */}
        <div className="wrap" style={{ position:'absolute', bottom:28, left:0, right:0, zIndex:2 }}>
          <div style={{ display:'flex', alignItems:'flex-end', gap:20 }}>
            <div style={{
              width:88, height:88, borderRadius:18, overflow:'hidden',
              border:'3px solid rgba(255,255,255,.25)', flexShrink:0,
              background:'var(--bg3)',
            }}>
              {g.photo
                ? <Image src={imgUrl('guide', g.photo)!} alt={g.name}
                    width={88} height={88} style={{ objectFit:'cover' }} />
                : <div style={{ width:'100%', height:'100%', display:'flex',
                    alignItems:'center', justifyContent:'center', fontSize:36 }}>👤</div>
              }
            </div>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:5 }}>
                <h1 style={{ fontFamily:'var(--font-display)', fontSize:32,
                  fontWeight:600, color:'#fff' }}>{g.name}</h1>
                <span style={{
                  display:'flex', alignItems:'center', gap:5,
                  background:'var(--gold)', color:'#000',
                  fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:6,
                }}>
                  <CheckCircle size={10} /> Verified Guide
                </span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <Stars v={g.rating} size={13} />
                <span style={{ fontSize:13, color:'rgba(255,255,255,.8)' }}>
                  {g.rating.toFixed(1)} rating
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:40, alignItems:'start' }}
          className="grid grid-cols-1 lg:grid-cols-guide gap-10">

          {/* Left column */}
          <div>
            {/* Stats */}
            <div style={{
              display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:28
            }}>
              {[
                { icon:Clock,    label:'Experience',   val:`${g.years_of_experience} Years` },
                { icon:Users,    label:'Tours Given',  val:'450+' },
                { icon:Calendar, label:'Avg. Response',val:'< 2 hours' },
              ].map(({ icon:Icon, label, val }) => (
                <div key={label} style={{
                  background:'var(--surface)', border:'1px solid var(--border)',
                  borderRadius:14, padding:'16px', textAlign:'center',
                }}>
                  <Icon size={18} color="var(--gold)" style={{ marginBottom:6 }} />
                  <p style={{ fontFamily:'var(--font-display)', fontSize:22,
                    fontWeight:600, color:'var(--text)', marginBottom:2 }}>{val}</p>
                  <p style={{ fontSize:11, color:'var(--text3)', textTransform:'uppercase',
                    letterSpacing:'0.07em' }}>{label}</p>
                </div>
              ))}
            </div>

            {/* Bio */}
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, padding:24, marginBottom:20,
            }}>
              <h2 style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:600,
                color:'var(--text)', marginBottom:12 }}>About {g.name.split(' ')[0]}</h2>
              <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.75 }}>{g.bio}</p>
            </div>

            {/* Languages */}
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, padding:24, marginBottom:20,
            }}>
              <h2 style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:600,
                color:'var(--text)', marginBottom:6 }}>Languages</h2>
              <p style={{ fontSize:13, color:'var(--text3)', marginBottom:14 }}>
                Fluent in the following languages
              </p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {langs.map((l: string) => (
                  <span key={l} className="tag tag-gold">{l}</span>
                ))}
              </div>
            </div>

            {/* Available days */}
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, padding:24,
            }}>
              <h2 style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:600,
                color:'var(--text)', marginBottom:14 }}>Available Days</h2>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {avDays.map((d: string) => (
                  <span key={d} className="tag tag-green" style={{ textTransform:'capitalize' }}>{d}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Booking card */}
          <div style={{ position:'sticky', top:84 }}>
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:20, overflow:'hidden', boxShadow:'var(--shadow-md)',
            }}>
              {/* Price header */}
              <div style={{
                background:'linear-gradient(135deg, #1a3a2e 0%, #2C4A3E 100%)',
                padding:'20px 24px',
              }}>
                <div style={{ display:'flex', alignItems:'flex-end', gap:4 }}>
                  <span style={{ fontFamily:'var(--font-display)', fontSize:36,
                    fontWeight:600, color:'var(--gold)' }}>
                    {g.daily_rate ? money(g.daily_rate) : 'On request'}
                  </span>
                  {g.daily_rate && (
                    <span style={{ fontSize:14, color:'rgba(255,255,255,.6)',
                      marginBottom:5 }}> / person</span>
                  )}
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:4 }}>
                  <Stars v={g.rating} size={12} />
                  <span style={{ fontSize:12, color:'rgba(255,255,255,.7)' }}>{g.rating.toFixed(1)}</span>
                </div>
              </div>

              <div style={{ padding:24 }}>
                {/* Tour date */}
                <div style={{ marginBottom:14 }}>
                  <label style={{ fontSize:11, fontWeight:600, letterSpacing:'0.08em',
                    textTransform:'uppercase', color:'var(--text3)', display:'block', marginBottom:6 }}>
                    Select Date
                  </label>
                  <input type="date" value={date}
                    onChange={e => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="inp" style={{ fontSize:14 }} />
                </div>

                {/* Available times */}
                <div style={{ marginBottom:14 }}>
                  <label style={{ fontSize:11, fontWeight:600, letterSpacing:'0.08em',
                    textTransform:'uppercase', color:'var(--text3)', display:'block', marginBottom:8 }}>
                    Available Times
                  </label>
                  {['09:00 AM','01:00 PM','04:30 PM'].map((t, i) => (
                    <div key={t} style={{
                      display:'flex', alignItems:'center', gap:10, padding:'9px 12px',
                      borderRadius:10, border:'1px solid',
                      borderColor: i===0 ? 'var(--gold)' : 'var(--border)',
                      background: i===0 ? 'rgba(201,162,0,.08)' : 'transparent',
                      marginBottom:6, cursor:'pointer',
                    }}>
                      <Clock size={13} color={i===0 ? 'var(--gold)' : 'var(--text3)'} />
                      <span style={{ fontSize:13, color: i===0 ? 'var(--gold-dark)' : 'var(--text2)',
                        fontWeight: i===0 ? 600 : 400 }}>{t}</span>
                    </div>
                  ))}
                </div>

                {/* Days */}
                <div style={{ marginBottom:14 }}>
                  <label style={{ fontSize:11, fontWeight:600, letterSpacing:'0.08em',
                    textTransform:'uppercase', color:'var(--text3)', display:'block', marginBottom:6 }}>
                    Number of Days
                  </label>
                  <input type="number" value={days}
                    onChange={e => setDays(Math.max(1, Number(e.target.value)))}
                    min={1} className="inp" style={{ fontSize:14 }} />
                </div>

                {/* Notes */}
                <div style={{ marginBottom:20 }}>
                  <label style={{ fontSize:11, fontWeight:600, letterSpacing:'0.08em',
                    textTransform:'uppercase', color:'var(--text3)', display:'block', marginBottom:6 }}>
                    Notes (optional)
                  </label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)}
                    rows={2} className="inp"
                    style={{ fontSize:13, resize:'none' }}
                    placeholder="Any special requests…" />
                </div>

                {/* Price breakdown */}
                {g.daily_rate && (
                  <div style={{
                    borderTop:'1px solid var(--border)', paddingTop:14,
                    marginBottom:18,
                  }}>
                    <div style={{ display:'flex', justifyContent:'space-between',
                      fontSize:13, color:'var(--text2)', marginBottom:6 }}>
                      <span>Tour for {days} day{days>1?'s':''}</span>
                      <span>{money(total)}</span>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between',
                      fontSize:13, color:'var(--text2)', marginBottom:10 }}>
                      <span>Service fee</span>
                      <span>{money(total * 0.05)}</span>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between',
                      fontSize:16, fontWeight:700, color:'var(--text)' }}>
                      <span>Total</span>
                      <span>{money(total * 1.05)}</span>
                    </div>
                  </div>
                )}

                {ok ? (
                  <button
                    onClick={() => book.mutate()}
                    disabled={!date || book.isPending}
                    className="btn btn-gold"
                    style={{ width:'100%', padding:'13px', fontSize:15,
                      opacity: (!date || book.isPending) ? 0.6 : 1 }}>
                    {book.isPending
                      ? <Loader2 size={16} style={{ animation:'spin 1s linear infinite' }} />
                      : 'Book This Tour'}
                  </button>
                ) : (
                  <Link href="/auth/login" className="btn btn-gold"
                    style={{ width:'100%', padding:'13px', fontSize:15 }}>
                    Sign in to Book
                  </Link>
                )}

                <p style={{ fontSize:11, color:'var(--text3)', textAlign:'center', marginTop:10 }}>
                  You won't be charged yet. Secure your spot now and pay later.
                </p>

                {/* Extras */}
                <div style={{ borderTop:'1px solid var(--border)', paddingTop:14, marginTop:14 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                    <MessageCircle size={13} color="var(--gold)" />
                    <div>
                      <p style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>Have questions?</p>
                      <p style={{ fontSize:11, color:'var(--text3)' }}>Message directly before booking</p>
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <Shield size={13} color="var(--gold)" />
                    <div>
                      <p style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>Local Insider</p>
                      <p style={{ fontSize:11, color:'var(--text3)' }}>Certified local expert</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
