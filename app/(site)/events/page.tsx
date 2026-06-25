'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { events as evtSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money, shortDate } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { Search, MapPin, Users, ChevronRight, Ticket } from 'lucide-react'

const CATS = ['All','Music','Arts','Food','Sports','Community']

export default function EventsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('All')

  const { data, isLoading } = useQuery({
    queryKey: ['events', page, search],
    queryFn: () => evtSvc.list({
      page, limit:12, status:'published', order:'asc',
      ...(search && { search }),
    }).then(r => r.data),
  })

  const items: any[] = data?.data || []
  const meta = data?.meta
  const now = new Date()

  const thisWeek   = items.filter(e => { const d = new Date(e.start_date); return d >= now && d <= new Date(+now + 7*864e5) })
  const nextWeek   = items.filter(e => { const d = new Date(e.start_date); return d > new Date(+now + 7*864e5) && d <= new Date(+now + 14*864e5) })
  const comingSoon = items.filter(e => new Date(e.start_date) > new Date(+now + 14*864e5))

  const sections = [
    { title:'This Weekend', count:thisWeek.length, evts:thisWeek },
    { title:'Next Week',    count:nextWeek.length, evts:nextWeek },
    { title:'Coming Soon',  count:comingSoon.length, evts:comingSoon },
  ].filter(s => s.evts.length > 0)

  const allSections = sections.length ? sections : [{ title:'Upcoming', count:items.length, evts:items }]

  return (
    <div>
      {/* Header */}
      <div className="wrap" style={{ paddingTop:48, paddingBottom:32 }}>
        <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between',
          alignItems:'flex-end', gap:16, marginBottom:28 }}>
          <div>
            <span className="tag tag-gold" style={{ marginBottom:12, display:'inline-flex' }}>
              What's Happening
            </span>
            <h1 className="display" style={{ fontSize:'clamp(28px,5vw,52px)', color:'var(--text)', lineHeight:1.1 }}>
              Discover Local{' '}
              <span style={{ color:'var(--gold)', fontStyle:'italic' }}>Events</span>
            </h1>
            <p style={{ fontSize:14, color:'var(--text3)', marginTop:8, maxWidth:440 }}>
              From underground music festivals to world-class art exhibitions.
            </p>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8, fontSize:13, color:'var(--text3)' }}>
            <Users size={15} color="var(--text3)" />
            <span><strong style={{ color:'var(--text)' }}>12.5k+</strong> searching today</span>
          </div>
        </div>

        {/* Category pills */}
        <div style={{ display:'flex', gap:8, overflowX:'auto', marginBottom:16 }}
          className="no-scroll">
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)}
              style={{
                flexShrink:0, padding:'7px 18px', borderRadius:99, fontSize:13,
                fontWeight:500, cursor:'pointer', fontFamily:'var(--font-body)',
                background:c===cat?'var(--gold)':'var(--bg2)',
                color:c===cat?'#000':'var(--text2)',
                border:`1px solid ${c===cat?'var(--gold)':'var(--border)'}`,
                transition:'all .15s',
              }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main layout */}
      <div className="wrap" style={{ paddingBottom:80 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:32, alignItems:'start' }}
          className="grid grid-cols-1 lg:grid-cols-events gap-8">

          {/* Events list */}
          <div>
            {isLoading ? (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ height:88, border:'1px solid var(--border)',
                    borderRadius:14, overflow:'hidden' }}>
                    <div className="skel" style={{ height:'100%' }} />
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div style={{ textAlign:'center', padding:'80px 0', color:'var(--text3)' }}>
                <p style={{ fontSize:32, marginBottom:12 }}>🎭</p>
                <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>No events found</p>
                <p style={{ fontSize:14 }}>Check back later for upcoming events.</p>
              </div>
            ) : (
              allSections.map(section => (
                <div key={section.title} style={{ marginBottom:36 }}>
                  <div style={{ display:'flex', justifyContent:'space-between',
                    alignItems:'center', marginBottom:16 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
                        fontWeight:600, color:'var(--text)' }}>{section.title}</h2>
                      <span className="tag tag-gold" style={{ fontSize:11 }}>{section.count}</span>
                    </div>
                    <Link href="/events"
                      style={{ fontSize:12, fontWeight:600, color:'var(--gold)',
                        textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}>
                      View full schedule <ChevronRight size={13} />
                    </Link>
                  </div>

                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    {section.evts.map(e => {
                      const d = new Date(e.start_date)
                      return (
                        <div key={e.id} style={{
                          display:'flex', gap:0, overflow:'hidden',
                          background:'var(--surface)', border:'1px solid var(--border)',
                          borderRadius:14, transition:'all .18s',
                        }}
                          onMouseEnter={ev => {
                            (ev.currentTarget as HTMLElement).style.borderColor = 'var(--gold)'
                            ;(ev.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(201,162,0,.15)'
                          }}
                          onMouseLeave={ev => {
                            (ev.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                            ;(ev.currentTarget as HTMLElement).style.boxShadow = 'none'
                          }}
                        >
                          {/* Date block */}
                          <div style={{
                            width:80, flexShrink:0, background:'var(--gold)',
                            display:'flex', flexDirection:'column', alignItems:'center',
                            justifyContent:'center', padding:'14px 0',
                          }}>
                            <span style={{ fontSize:11, fontWeight:600, color:'rgba(0,0,0,.6)',
                              textTransform:'uppercase', letterSpacing:'0.05em' }}>
                              {d.toLocaleString('en',{ month:'short' })}
                            </span>
                            <span style={{ fontFamily:'var(--font-display)', fontSize:28,
                              fontWeight:700, color:'#000', lineHeight:1 }}>
                              {d.getDate()}
                            </span>
                          </div>

                          {/* Image */}
                          <div style={{ width:96, flexShrink:0, position:'relative', overflow:'hidden' }}>
                            {e.image
                              ? <Image src={imgUrl('event', e.image)!} alt={e.title}
                                  fill style={{ objectFit:'cover' }} />
                              : <div style={{ height:'100%', background:'var(--bg3)',
                                  display:'flex', alignItems:'center', justifyContent:'center',
                                  fontSize:28 }}>🎭</div>
                            }
                          </div>

                          {/* Content */}
                          <div style={{ flex:1, padding:'14px 16px', minWidth:0 }}>
                            <span className="tag tag-gold" style={{ fontSize:10, marginBottom:6, display:'inline-flex' }}>
                              {e.status || 'upcoming'}
                            </span>
                            <h4 style={{ fontWeight:600, fontSize:15, color:'var(--text)',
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

                          {/* CTA */}
                          <div style={{ padding:'14px 14px 14px 0',
                            display:'flex', alignItems:'center', flexShrink:0 }}>
                            <Link href={`/events/${e.id}`} className="btn btn-gold"
                              style={{ fontSize:12, padding:'8px 14px', borderRadius:10,
                                display:'flex', alignItems:'center', gap:5 }}>
                              <Ticket size={12} /> Tickets
                            </Link>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))
            )}

            {meta && (
              <p style={{ textAlign:'center', fontSize:13, color:'var(--text3)', marginTop:8 }}>
                Showing {items.length} of {meta.total} upcoming events
              </p>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ display:'flex', flexDirection:'column', gap:16, position:'sticky', top:84 }}>
            {/* Search */}
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, padding:18 }}>
              <h3 style={{ fontSize:14, fontWeight:600, color:'var(--text)', marginBottom:12 }}>
                Quick Search
              </h3>
              <div style={{
                display:'flex', alignItems:'center', gap:8,
                background:'var(--bg2)', border:'1px solid var(--border)',
                borderRadius:10, padding:'0 12px',
              }}>
                <Search size={13} color="var(--text3)" />
                <input value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  placeholder="Find festivals, talks…"
                  style={{ flex:1, background:'transparent', border:'none', outline:'none',
                    fontSize:13, color:'var(--text)', padding:'10px 0',
                    fontFamily:'var(--font-body)' }} />
              </div>
            </div>

            {/* Browse categories */}
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, padding:18 }}>
              <p style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                letterSpacing:'0.07em', color:'var(--text3)', marginBottom:10 }}>
                Browse Categories
              </p>
              <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
                {CATS.map(c => (
                  <button key={c} onClick={() => setCat(c)}
                    style={{
                      width:'100%', textAlign:'left', padding:'9px 12px', borderRadius:10,
                      fontSize:13, fontFamily:'var(--font-body)', cursor:'pointer', border:'none',
                      background:c===cat?'var(--gold)':'transparent',
                      color:c===cat?'#000':'var(--text2)',
                      fontWeight:c===cat?600:400,
                      display:'flex', justifyContent:'space-between', alignItems:'center',
                      transition:'all .12s',
                    }}
                    onMouseEnter={e => { if (c!==cat) (e.currentTarget as HTMLElement).style.background='var(--bg2)' }}
                    onMouseLeave={e => { if (c!==cat) (e.currentTarget as HTMLElement).style.background='transparent' }}>
                    {c}
                    {c===cat && <ChevronRight size={13} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Newsletter */}
            <div style={{
              background:'linear-gradient(135deg, var(--accent) 0%, #1a3a2e 100%)',
              borderRadius:16, padding:20,
            }}>
              <h3 style={{ fontSize:15, fontWeight:600, color:'#fff', marginBottom:6 }}>
                Never miss a beat
              </h3>
              <p style={{ fontSize:12, color:'rgba(255,255,255,.6)', marginBottom:14, lineHeight:1.6 }}>
                Get weekly updates on exclusive events and early bird ticket drops.
              </p>
              <input placeholder="your@email.com" className="inp"
                style={{ fontSize:13, marginBottom:10, background:'rgba(255,255,255,.12)',
                  border:'1px solid rgba(255,255,255,.2)', color:'#fff' }} />
              <button className="btn btn-gold" style={{ width:'100%', fontSize:13, padding:'10px' }}>
                Join VIP List
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
