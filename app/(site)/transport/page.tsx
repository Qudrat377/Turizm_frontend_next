'use client'
import { MapPin, Plane, Train, Bus, Phone, MessageCircle, Copy, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'

const HUBS = [
  { type:'Airport', icon:Plane,  name:'City International Airport (CIA)', addr:'Terminal 1, Aviation Way, North District, 50291', dist:'18.5 km', amenities:['WiFi','Food','Shopping','Lounge'], col:'#3B82F6' },
  { type:'Train',   icon:Train,  name:'Grand Central Station',            addr:'100 Railway Plaza, Downtown Metro, 50110',       dist:'1.2 km',  amenities:['Food','WiFi','Lockers'],        col:'#10B981' },
  { type:'Bus',     icon:Bus,    name:'Metropolitan Bus Terminal',         addr:'45 Crossroad Avenue, East Gate District, 50145', dist:'3.8 km',  amenities:['Food','ATM','Parking'],         col:'#F59E0B' },
]
const RIDES = [
  { name:'City Taxi Co.',   desc:'Available 24/7, fixed rates to airport', contact:'+1 (555) 0123', col:'var(--gold)' },
  { name:'Express Shuttle', desc:'Shared vans to major hotels',             contact:'Book Space →', col:'#3B82F6'     },
  { name:'Safety Escort',   desc:'Late-night transit assistance',           contact:'Get Help →',   col:'var(--red)'  },
]

export default function TransportPage() {
  return (
    <div className="wrap" style={{ paddingTop:48, paddingBottom:80 }}>
      {/* Header */}
      <nav style={{ fontSize:12, color:'var(--text3)', marginBottom:16 }}>Transport & Help Center</nav>
      <span className="tag tag-gold" style={{ marginBottom:16, display:'inline-flex' }}>Travel Logistics</span>
      <h1 className="display" style={{ fontSize:'clamp(26px,4vw,44px)', color:'var(--text)', marginBottom:10 }}>
        Transport & Help Center
      </h1>
      <p style={{ fontSize:15, color:'var(--text2)', maxWidth:520, marginBottom:48, lineHeight:1.7 }}>
        Everything you need to navigate the city like a local. Find addresses for major hubs,
        contact reliable taxi services, or view the city transit map.
      </p>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:32, alignItems:'start' }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Transit Hubs */}
        <div>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:600,
            color:'var(--text)', marginBottom:20, display:'flex', alignItems:'center', gap:10 }}>
            <MapPin size={20} color="var(--gold)" /> Transit Hubs
          </h2>

          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {HUBS.map(h => {
              const Icon = h.icon
              return (
                <div key={h.name} style={{
                  background:'var(--surface)', border:'1px solid var(--border)',
                  borderRadius:16, overflow:'hidden', display:'flex',
                }}>
                  {/* Icon side */}
                  <div style={{
                    width:80, flexShrink:0, display:'flex', flexDirection:'column',
                    alignItems:'center', justifyContent:'center', padding:'16px 0',
                    background:`${h.col}12`,
                  }}>
                    <span style={{
                      fontSize:10, fontWeight:600, color:h.col, textTransform:'uppercase',
                      letterSpacing:'0.06em', marginBottom:6,
                    }}>{h.type}</span>
                    <Icon size={24} color={h.col} />
                  </div>

                  {/* Content */}
                  <div style={{ padding:'16px', flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', gap:8, marginBottom:4 }}>
                      <h3 style={{ fontWeight:600, fontSize:13, color:'var(--text)' }}>{h.name}</h3>
                      <span style={{ fontSize:11, color:'var(--text3)', flexShrink:0 }}>{h.dist}</span>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:10 }}>
                      <MapPin size={11} color="var(--text3)" />
                      <p style={{ fontSize:12, color:'var(--text3)', overflow:'hidden',
                        textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{h.addr}</p>
                    </div>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:12 }}>
                      {h.amenities.map(a => (
                        <span key={a} className="tag tag-dark" style={{ fontSize:10 }}>{a}</span>
                      ))}
                    </div>
                    <div style={{ display:'flex', gap:8 }}>
                      <button className="btn btn-gold"
                        onClick={() => toast.success('Opening in Maps…')}
                        style={{ fontSize:12, padding:'7px 14px', borderRadius:8,
                          display:'flex', alignItems:'center', gap:5 }}>
                        <MapPin size={11} /> Get Directions
                      </button>
                      <button
                        onClick={() => { navigator.clipboard.writeText(h.addr); toast.success('Copied!') }}
                        className="btn btn-outline"
                        style={{ fontSize:12, padding:'7px 10px', borderRadius:8 }}>
                        <Copy size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Pro tip */}
            <div style={{
              background:'rgba(201,162,0,.07)', border:'1px solid rgba(201,162,0,.25)',
              borderRadius:14, padding:'14px 16px',
              display:'flex', gap:12, alignItems:'flex-start',
            }}>
              <div style={{ width:32, height:32, borderRadius:8, background:'var(--gold)',
                display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <span style={{ fontSize:13, fontWeight:700, color:'#000' }}>!</span>
              </div>
              <div>
                <p style={{ fontSize:13, fontWeight:600, color:'var(--text)', marginBottom:4 }}>
                  Pro Tip: Local Transit Passes
                </p>
                <p style={{ fontSize:12, color:'var(--text2)', lineHeight:1.6 }}>
                  Most stations offer a "Visitor Connect" card for unlimited bus and train rides.
                  Purchase at any kiosk in the Airport or Grand Central Station.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Map */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:16, padding:20 }}>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:20, fontWeight:600,
              color:'var(--text)', marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
              <MapPin size={18} color="var(--gold)" /> Transit Network Map
            </h2>
            <div style={{
              height:200, borderRadius:12, background:'var(--bg3)',
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
              border:'1px solid var(--border)', position:'relative', overflow:'hidden',
            }}>
              {/* Decorative map lines */}
              <svg width="100%" height="100%" style={{ position:'absolute', opacity:.3 }}>
                {[20,40,60,80].map(y => <line key={y} x1="0" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke="var(--border2)" strokeWidth="1" />)}
                {[20,40,60,80].map(x => <line key={x} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="var(--border2)" strokeWidth="1" />)}
                <line x1="5%" y1="30%" x2="90%" y2="70%" stroke="var(--gold)" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="10%" y1="70%" x2="85%" y2="25%" stroke="#3B82F6" strokeWidth="2" strokeDasharray="4 3" />
                {[[35,45],[55,55],[70,35],[45,65]].map(([cx,cy], i) => (
                  <circle key={i} cx={`${cx}%`} cy={`${cy}%`} r="5" fill="var(--gold)" />
                ))}
              </svg>
              <MapPin size={28} color="var(--text3)" style={{ zIndex:1, marginBottom:8 }} />
              <p style={{ fontSize:13, color:'var(--text3)', zIndex:1 }}>Interactive city map</p>
            </div>
            <button className="btn btn-outline" style={{ width:'100%', marginTop:12,
              fontSize:13, padding:'10px', display:'flex', alignItems:'center', gap:6,
              justifyContent:'center' }}>
              <ExternalLink size={13} /> View Full Interactive Map
            </button>
          </div>

          {/* Ride & Emergency */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:16, padding:20 }}>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:20, fontWeight:600,
              color:'var(--text)', marginBottom:16 }}>
              🚕 Ride & Emergency
            </h2>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {RIDES.map(r => (
                <div key={r.name} style={{
                  display:'flex', alignItems:'center', gap:12, padding:'11px 12px',
                  borderRadius:12, border:'1px solid var(--border)',
                  transition:'background .12s', cursor:'default',
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg2)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                  <div style={{ width:36, height:36, borderRadius:10, background:'var(--bg2)',
                    display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <Phone size={15} color="var(--text3)" />
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontWeight:600, fontSize:13, color:'var(--text)' }}>{r.name}</p>
                    <p style={{ fontSize:12, color:'var(--text3)' }}>{r.desc}</p>
                  </div>
                  <span style={{ fontSize:12, fontWeight:700, color:r.col, flexShrink:0 }}>
                    {r.contact}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Support */}
          <div style={{
            background:'linear-gradient(135deg, var(--accent) 0%, #1a3a2e 100%)',
            borderRadius:16, padding:24,
          }}>
            <h3 style={{ fontSize:16, fontWeight:600, color:'#fff', marginBottom:6 }}>
              Need Direct Support?
            </h3>
            <p style={{ fontSize:13, color:'rgba(255,255,255,.65)', marginBottom:18, lineHeight:1.6 }}>
              Our support team is online to help you with luggage, lost items, or specific travel queries.
            </p>
            <button className="btn btn-gold"
              style={{ width:'100%', padding:'12px', fontSize:14,
                display:'flex', alignItems:'center', gap:8, justifyContent:'center' }}>
              <MessageCircle size={15} /> Chat with an Agent
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
