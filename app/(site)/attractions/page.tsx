'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { attractions as attrSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import Link from 'next/link'
import Image from 'next/image'
import { Search, MapPin, Eye, ChevronLeft, ChevronRight } from 'lucide-react'

export default function AttractionsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['attractions', page, search],
    queryFn: () => attrSvc.list({
      page, limit:9, is_public:true,
      ...(search && { search }),
    }).then(r => r.data),
  })

  const items: any[] = data?.data || []
  const meta = data?.meta
  const pages = meta?.total_pages || 1

  return (
    <div className="wrap" style={{ paddingTop:48, paddingBottom:80 }}>
      <h1 className="display" style={{ fontSize:'clamp(28px,5vw,48px)',
        color:'var(--text)', marginBottom:8 }}>Attractions</h1>
      <p style={{ fontSize:15, color:'var(--text2)', marginBottom:28 }}>
        Discover the most remarkable places to visit.
      </p>

      <div style={{ display:'flex', gap:10, marginBottom:32, maxWidth:500 }}>
        <div style={{
          display:'flex', alignItems:'center', gap:10, flex:1,
          background:'var(--surface)', border:'1px solid var(--border)',
          borderRadius:12, padding:'0 14px',
        }}>
          <Search size={15} color="var(--text3)" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search attractions…"
            style={{ flex:1, background:'transparent', border:'none', outline:'none',
              fontSize:14, color:'var(--text)', padding:'12px 0',
              fontFamily:'var(--font-body)' }} />
        </div>
      </div>

      {isLoading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
          {[1,2,3,4,5,6].map(i => (
            <div key={i} style={{ border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
              <div className="skel" style={{ height:200 }} />
              <div style={{ padding:16 }}>
                <div className="skel" style={{ height:15, width:'60%', marginBottom:8 }} />
                <div className="skel" style={{ height:12, width:'40%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div style={{ textAlign:'center', padding:'80px 0', color:'var(--text3)' }}>
          <p style={{ fontSize:48, marginBottom:12 }}>🗿</p>
          <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)' }}>No attractions found</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
          {items.map(a => (
            <div key={a.id} className="card">
              <div style={{ position:'relative', height:200, overflow:'hidden' }}>
                {a.image
                  ? <Image src={imgUrl('attraction', a.image)!} alt={a.name}
                      fill style={{ objectFit:'cover' }} />
                  : <div style={{ height:'100%', background:'var(--bg3)',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:48 }}>🗿</div>
                }
                <div style={{ position:'absolute', bottom:10, right:10,
                  display:'flex', alignItems:'center', gap:4,
                  background:'rgba(0,0,0,.6)', borderRadius:7, padding:'3px 8px' }}>
                  <Eye size={11} color="rgba(255,255,255,.8)" />
                  <span style={{ fontSize:11, color:'rgba(255,255,255,.8)' }}>
                    {a.views_count}
                  </span>
                </div>
              </div>
              <div style={{ padding:'14px 16px 16px' }}>
                <h3 style={{ fontFamily:'var(--font-display)', fontSize:18, fontWeight:600,
                  color:'var(--text)', marginBottom:6, overflow:'hidden',
                  textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.name}</h3>
                <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:8 }}>
                  <MapPin size={12} color="var(--text3)" />
                  <span style={{ fontSize:12, color:'var(--text3)', overflow:'hidden',
                    textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.address}</span>
                </div>
                {a.description && (
                  <p style={{ fontSize:12, color:'var(--text3)',
                    display:'-webkit-box', WebkitLineClamp:2,
                    WebkitBoxOrient:'vertical', overflow:'hidden',
                    marginBottom:0 }}>{a.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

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
  )
}
