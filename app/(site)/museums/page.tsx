'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { museums as museumSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Star, MapPin, Clock, ChevronLeft, ChevronRight } from 'lucide-react'

export default function MuseumsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['museums', page, search],
    queryFn: () => museumSvc.list({
      page, limit:9, is_active:true,
      ...(search && { search }),
    }).then(r => r.data),
  })

  const items: any[] = data?.data || []
  const meta = data?.meta
  const pages = meta?.total_pages || 1

  return (
    <div>
      <div className="wrap" style={{ paddingTop:48, paddingBottom:80 }}>
        <h1 className="display" style={{ fontSize:'clamp(28px,5vw,48px)',
          color:'var(--text)', marginBottom:8 }}>Discover Museums</h1>
        <p style={{ fontSize:15, color:'var(--text2)', marginBottom:28 }}>
          Explore history, art, and culture in world-class museums.
        </p>

        {/* Search */}
        <div style={{ display:'flex', gap:10, marginBottom:32, maxWidth:500 }}>
          <div style={{
            display:'flex', alignItems:'center', gap:10, flex:1,
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:12, padding:'0 14px',
          }}>
            <Search size={15} color="var(--text3)" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search museums…"
              style={{ flex:1, background:'transparent', border:'none', outline:'none',
                fontSize:14, color:'var(--text)', padding:'12px 0',
                fontFamily:'var(--font-body)' }} />
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
                <div className="skel" style={{ height:200 }} />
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
            <p style={{ fontSize:48, marginBottom:12 }}>🏛</p>
            <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)' }}>No museums found</p>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
            {items.map(m => (
              <div key={m.id} className="card" style={{ cursor:'default' }}>
                <div style={{ position:'relative', height:200, overflow:'hidden' }}>
                  {m.image
                    ? <Image src={imgUrl('museum', m.image)!} alt={m.name}
                        fill style={{ objectFit:'cover' }} />
                    : <div style={{ height:'100%', background:'var(--bg3)',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:48 }}>🏛</div>
                  }
                  <div style={{ position:'absolute', bottom:10, left:10,
                    display:'flex', alignItems:'center', gap:4,
                    background:'rgba(0,0,0,.6)', borderRadius:7, padding:'3px 8px' }}>
                    <Star size={11} fill="var(--gold)" color="var(--gold)" />
                    <span style={{ fontSize:12, color:'#fff', fontWeight:600 }}>
                      {m.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
                <div style={{ padding:'14px 16px 16px' }}>
                  <h3 style={{ fontFamily:'var(--font-display)', fontSize:18, fontWeight:600,
                    color:'var(--text)', marginBottom:5, overflow:'hidden',
                    textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{m.name}</h3>
                  <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:6 }}>
                    <MapPin size={12} color="var(--text3)" />
                    <span style={{ fontSize:12, color:'var(--text3)', overflow:'hidden',
                      textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{m.address}</span>
                  </div>
                  {m.working_hours && (
                    <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:10 }}>
                      <Clock size={12} color="var(--text3)" />
                      <span style={{ fontSize:12, color:'var(--text3)' }}>{m.working_hours}</span>
                    </div>
                  )}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <span style={{ fontSize:14, fontWeight:700, color:'var(--gold)' }}>
                      {m.ticket_price ? money(m.ticket_price) : 'Free Entry'}
                    </span>
                    <Link href={`/museums/${m.id}`} style={{
                      padding:'7px 16px', borderRadius:9, fontSize:13, fontWeight:600,
                      background:'var(--gold)', color:'#000', textDecoration:'none',
                    }}>Visit →</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display:'flex', justifyContent:'center', gap:8, marginTop:40 }}>
            <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
              style={{ padding:'8px 12px', borderRadius:10, border:'1px solid var(--border)',
                background:'transparent', cursor:'pointer', opacity:page===1?.4:1,
                display:'flex', alignItems:'center' }}>
              <ChevronLeft size={15} />
            </button>
            {Array.from({length:pages},(_,i)=>i+1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{
                  width:36, height:36, borderRadius:10, border:'1px solid',
                  borderColor:p===page?'var(--gold)':'var(--border)',
                  background:p===page?'var(--gold)':'transparent',
                  color:p===page?'#000':'var(--text2)',
                  fontSize:13, cursor:'pointer', fontFamily:'var(--font-body)',
                }}>{p}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(pages,p+1))} disabled={page===pages}
              style={{ padding:'8px 12px', borderRadius:10, border:'1px solid var(--border)',
                background:'transparent', cursor:'pointer', opacity:page===pages?.4:1,
                display:'flex', alignItems:'center' }}>
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
