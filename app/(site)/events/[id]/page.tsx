'use client'
import { useQuery } from '@tanstack/react-query'
import { events as evtSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money, dateStr } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Calendar, MapPin, Users,
  Ticket, Clock, Share2, Heart,
} from 'lucide-react'

const STATUS_COLOR: Record<string,{bg:string;color:string}> = {
  published:  { bg:'rgba(39,98,58,.12)',   color:'#27623A' },
  cancelled:  { bg:'rgba(192,57,43,.12)', color:'#C0392B' },
  postponed:  { bg:'rgba(245,158,11,.12)',color:'#B45309' },
  completed:  { bg:'rgba(59,130,246,.12)',color:'#1D4ED8' },
  draft:      { bg:'rgba(107,114,128,.12)',color:'#6B7280'},
}

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const { data, isLoading } = useQuery({
    queryKey: ['event', params.id],
    queryFn:  () => evtSvc.get(params.id).then(r => r.data),
  })

  if (isLoading) return (
    <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
      <div className="skel" style={{ height:280, borderRadius:20, marginBottom:32 }} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:32 }}>
        <div>
          {[1,2].map(i => (
            <div key={i} className="skel" style={{ height:100, borderRadius:14, marginBottom:14 }} />
          ))}
        </div>
        <div className="skel" style={{ height:320, borderRadius:18 }} />
      </div>
    </div>
  )

  if (!data) return (
    <div className="wrap" style={{ paddingTop:80, textAlign:'center' }}>
      <p style={{ fontSize:48, marginBottom:12 }}>🎭</p>
      <h2 style={{ fontFamily:'var(--font-display)', fontSize:24,
        color:'var(--text)', marginBottom:8 }}>Event not found</h2>
      <Link href="/events" style={{ color:'var(--gold)', textDecoration:'none', fontSize:14 }}>
        ← Back to Events
      </Link>
    </div>
  )

  const ev = data
  const date = new Date(ev.start_date)
  const st   = STATUS_COLOR[ev.status] || STATUS_COLOR.draft

  return (
    <div>
      {/* Hero */}
      <div style={{ position:'relative', height:320, overflow:'hidden', background:'var(--bg3)' }}>
        {ev.image ? (
          <Image src={imgUrl('event', ev.image)!} alt={ev.title}
            fill style={{ objectFit:'cover' }} priority />
        ) : (
          <div style={{ height:'100%', display:'flex', alignItems:'center',
            justifyContent:'center',
            background:'linear-gradient(135deg, #1a3a2e 0%, #2C4A3E 100%)',
            fontSize:80 }}>🎭</div>
        )}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(to top, rgba(0,0,0,.8) 0%, rgba(0,0,0,.15) 55%)',
        }} />

        {/* Back */}
        <div className="wrap" style={{ position:'absolute', top:24, left:0, right:0, zIndex:2 }}>
          <Link href="/events" style={{
            display:'inline-flex', alignItems:'center', gap:6,
            color:'rgba(255,255,255,.85)', textDecoration:'none', fontSize:13,
            background:'rgba(0,0,0,.35)', padding:'7px 14px', borderRadius:99,
            backdropFilter:'blur(8px)',
          }}>
            <ArrowLeft size={14} /> Back to Events
          </Link>
        </div>

        {/* Date badge */}
        <div style={{
          position:'absolute', top:24, right:24, zIndex:2,
          background:'var(--gold)', borderRadius:14, padding:'10px 16px', textAlign:'center',
        }}>
          <p style={{ fontSize:12, fontWeight:600, color:'rgba(0,0,0,.6)',
            textTransform:'uppercase', letterSpacing:'0.05em' }}>
            {date.toLocaleString('en', { month:'short' })}
          </p>
          <p style={{ fontFamily:'var(--font-display)', fontSize:28,
            fontWeight:700, color:'#000', lineHeight:1 }}>{date.getDate()}</p>
        </div>

        <div className="wrap" style={{ position:'absolute', bottom:28, left:0, right:0, zIndex:2 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
            <span style={{
              fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:6,
              background:st.bg, color:st.color, textTransform:'capitalize',
              border:`1px solid ${st.color}30`,
            }}>{ev.status}</span>
          </div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(22px,4vw,40px)',
            fontWeight:600, color:'#fff', marginBottom:8, lineHeight:1.1 }}>{ev.title}</h1>
          <div style={{ display:'flex', flexWrap:'wrap', gap:14 }}>
            {ev.location && (
              <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                <MapPin size={13} color="rgba(255,255,255,.7)" />
                <span style={{ fontSize:13, color:'rgba(255,255,255,.7)' }}>{ev.location}</span>
              </div>
            )}
            {ev.organizer && (
              <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                <Users size={13} color="rgba(255,255,255,.7)" />
                <span style={{ fontSize:13, color:'rgba(255,255,255,.7)' }}>by {ev.organizer}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="wrap" style={{ paddingTop:36, paddingBottom:80 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:32, alignItems:'start' }}
          className="grid grid-cols-1 lg:grid-cols-rest gap-8">

          {/* Left */}
          <div>
            {/* Info cards */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',
              gap:12, marginBottom:20 }}>
              {[
                { icon:Calendar, label:'Date',     val:dateStr(ev.start_date) },
                ...(ev.end_date ? [{ icon:Clock, label:'Ends',   val:dateStr(ev.end_date) }] : []),
                ...(ev.capacity ? [{ icon:Users, label:'Capacity', val:`${ev.capacity} seats` }] : []),
              ].map(({ icon:Icon, label, val }) => (
                <div key={label} style={{
                  background:'var(--surface)', border:'1px solid var(--border)',
                  borderRadius:14, padding:'14px 16px',
                  display:'flex', alignItems:'center', gap:12,
                }}>
                  <div style={{ width:38, height:38, borderRadius:10,
                    background:'rgba(201,162,0,.1)', display:'flex',
                    alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <Icon size={17} color="var(--gold)" />
                  </div>
                  <div>
                    <p style={{ fontSize:11, color:'var(--text3)', marginBottom:2 }}>{label}</p>
                    <p style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{val}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            {ev.description && (
              <div style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:16, padding:24, marginBottom:20,
              }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
                  fontWeight:600, color:'var(--text)', marginBottom:12 }}>About this event</h2>
                <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.8 }}>
                  {ev.description}
                </p>
              </div>
            )}
          </div>

          {/* Right — Ticket card */}
          <div style={{ position:'sticky', top:84 }}>
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:20, overflow:'hidden', boxShadow:'0 8px 32px rgba(0,0,0,.1)',
            }}>
              <div style={{
                background:'linear-gradient(135deg, #1a3a2e 0%, #2C4A3E 100%)',
                padding:'22px',
              }}>
                <p style={{ fontSize:12, color:'rgba(255,255,255,.6)', marginBottom:6 }}>
                  Ticket price
                </p>
                <p style={{ fontFamily:'var(--font-display)', fontSize:36,
                  fontWeight:700, color:'var(--gold)', lineHeight:1 }}>
                  {ev.price === 0 ? 'FREE' : money(ev.price)}
                </p>
                {ev.price > 0 && (
                  <p style={{ fontSize:12, color:'rgba(255,255,255,.5)', marginTop:4 }}>
                    per person
                  </p>
                )}
              </div>

              <div style={{ padding:20 }}>
                {/* Details */}
                <div style={{ display:'flex', flexDirection:'column', gap:10,
                  marginBottom:20 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <Calendar size={14} color="var(--gold)" />
                    <span style={{ fontSize:13, color:'var(--text2)' }}>
                      {dateStr(ev.start_date)}
                    </span>
                  </div>
                  {ev.location && (
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <MapPin size={14} color="var(--gold)" />
                      <span style={{ fontSize:13, color:'var(--text2)' }}>{ev.location}</span>
                    </div>
                  )}
                  {ev.end_date && (
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <Clock size={14} color="var(--gold)" />
                      <span style={{ fontSize:13, color:'var(--text2)' }}>
                        Ends {dateStr(ev.end_date)}
                      </span>
                    </div>
                  )}
                </div>

                {/* CTA */}
                {ev.status === 'published' ? (
                  <button onClick={() => toast.success('Ticket reserved! Check your email. 🎉')}
                    style={{
                      width:'100%', padding:'13px', borderRadius:12, fontSize:15,
                      fontWeight:700, border:'none', cursor:'pointer',
                      background:'var(--gold)', color:'#000', fontFamily:'var(--font-body)',
                      display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                      marginBottom:10,
                    }}>
                    <Ticket size={16} />
                    {ev.price === 0 ? 'Reserve Free Spot' : 'Get Tickets'}
                  </button>
                ) : (
                  <div style={{
                    padding:'12px', borderRadius:12, textAlign:'center',
                    background:'var(--bg2)', marginBottom:10,
                  }}>
                    <p style={{ fontSize:13, color:'var(--text3)', fontWeight:500 }}>
                      {ev.status === 'cancelled' ? '❌ This event was cancelled'
                       : ev.status === 'completed' ? '✅ This event has ended'
                       : '⏳ Tickets not yet available'}
                    </p>
                  </div>
                )}

                <button onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  toast.success('Link copied!')
                }} style={{
                  width:'100%', padding:'10px', borderRadius:12, fontSize:13,
                  fontWeight:500, cursor:'pointer', fontFamily:'var(--font-body)',
                  background:'var(--bg2)', border:'1px solid var(--border)',
                  color:'var(--text2)', display:'flex', alignItems:'center',
                  justifyContent:'center', gap:6,
                }}>
                  <Share2 size={14} /> Share Event
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
