'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { museums as museumSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money } from '@/lib/utils'
import { useAuth } from '@/store/auth'
import Link from 'next/link'
import Image from 'next/image'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Star, MapPin, Clock, Phone, Globe,
  Ticket, Heart, Share2, ChevronRight,
} from 'lucide-react'

export default function MuseumDetailPage({ params }: { params: { id: string } }) {
  const { ok } = useAuth()
  const qc = useQueryClient()
  const [tab, setTab] = useState<'exhibits'|'gallery'|'reviews'>('exhibits')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['museum', params.id],
    queryFn:  () => museumSvc.get(params.id).then(r => r.data),
  })
  const { data: exhibits } = useQuery({
    queryKey: ['museum-exhibits', params.id],
    queryFn:  () => museumSvc.exhibits(params.id).then(r => r.data),
    enabled: tab === 'exhibits',
  })
  const { data: gallery } = useQuery({
    queryKey: ['museum-gallery', params.id],
    queryFn:  () => museumSvc.gallery(params.id).then(r => r.data),
    enabled: tab === 'gallery',
  })
  const { data: reviews, refetch: refetchReviews } = useQuery({
    queryKey: ['museum-reviews', params.id],
    queryFn:  () => museumSvc.reviews(params.id).then(r => r.data),
    enabled: tab === 'reviews',
  })

  const favMu = useMutation({
    mutationFn: () => museumSvc.fav(params.id),
    onSuccess: (res: any) => {
      toast.success(res.data?.message || 'Done')
      qc.invalidateQueries({ queryKey:['museum', params.id] })
    },
  })
  const reviewMu = useMutation({
    mutationFn: () => museumSvc.addReview(params.id, { rating, comment }),
    onSuccess: () => {
      toast.success('Review added!'); setComment(''); refetchReviews()
    },
    onError: (e: any) => toast.error(e?.response?.data?.detail || 'Failed'),
  })

  if (isLoading) return (
    <div className="wrap" style={{ paddingTop:40, paddingBottom:80 }}>
      <div className="skel" style={{ height:300, borderRadius:20, marginBottom:32 }} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:32 }}>
        <div>
          {[1,2].map(i => (
            <div key={i} className="skel" style={{ height:100, borderRadius:14, marginBottom:14 }} />
          ))}
        </div>
        <div className="skel" style={{ height:300, borderRadius:18 }} />
      </div>
    </div>
  )

  if (!data) return (
    <div className="wrap" style={{ paddingTop:80, textAlign:'center' }}>
      <p style={{ fontSize:48, marginBottom:12 }}>🏛</p>
      <h2 style={{ fontFamily:'var(--font-display)', fontSize:24, color:'var(--text)', marginBottom:8 }}>
        Museum not found
      </h2>
      <Link href="/museums" style={{ color:'var(--gold)', textDecoration:'none', fontSize:14 }}>
        ← Back to Museums
      </Link>
    </div>
  )

  const m = data
  const exhibitList: any[] = Array.isArray(exhibits) ? exhibits : []
  const galleryList: any[] = Array.isArray(gallery)  ? gallery  : []
  const reviewList:  any[] = Array.isArray(reviews)  ? reviews  : []

  return (
    <div>
      {/* Hero */}
      <div style={{ position:'relative', height:340, overflow:'hidden', background:'var(--bg3)' }}>
        {m.image ? (
          <Image src={imgUrl('museum', m.image)!} alt={m.name}
            fill style={{ objectFit:'cover' }} priority />
        ) : (
          <div style={{ height:'100%', display:'flex', alignItems:'center',
            justifyContent:'center',
            background:'linear-gradient(135deg, #1a2a3a 0%, #2a3a4a 100%)',
            fontSize:80 }}>🏛</div>
        )}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(to top, rgba(0,0,0,.8) 0%, rgba(0,0,0,.15) 55%)',
        }} />

        {/* Back */}
        <div className="wrap" style={{ position:'absolute', top:24, left:0, right:0, zIndex:2 }}>
          <Link href="/museums" style={{
            display:'inline-flex', alignItems:'center', gap:6,
            color:'rgba(255,255,255,.85)', textDecoration:'none', fontSize:13,
            background:'rgba(0,0,0,.35)', padding:'7px 14px', borderRadius:99,
            backdropFilter:'blur(8px)',
          }}>
            <ArrowLeft size={14} /> Back to Museums
          </Link>
        </div>

        <div className="wrap" style={{ position:'absolute', bottom:28, left:0, right:0, zIndex:2 }}>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(22px,4vw,40px)',
            fontWeight:600, color:'#fff', marginBottom:8, lineHeight:1.1 }}>{m.name}</h1>
          <div style={{ display:'flex', flexWrap:'wrap', gap:14, alignItems:'center' }}>
            <div style={{ display:'flex', alignItems:'center', gap:4 }}>
              <Star size={13} fill="var(--gold)" color="var(--gold)" />
              <span style={{ fontSize:14, fontWeight:600, color:'#fff' }}>
                {m.rating.toFixed(1)}
              </span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:4 }}>
              <MapPin size={13} color="rgba(255,255,255,.7)" />
              <span style={{ fontSize:13, color:'rgba(255,255,255,.7)' }}>{m.address}</span>
            </div>
            {m.working_hours && (
              <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                <Clock size={13} color="rgba(255,255,255,.7)" />
                <span style={{ fontSize:13, color:'rgba(255,255,255,.7)' }}>{m.working_hours}</span>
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
            {/* Description */}
            {m.description && (
              <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:16, padding:24, marginBottom:20 }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:22,
                  fontWeight:600, color:'var(--text)', marginBottom:12 }}>About this museum</h2>
                <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.8 }}>{m.description}</p>
              </div>
            )}

            {/* Tabs */}
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:16, overflow:'hidden' }}>
              <div style={{ display:'flex', borderBottom:'1px solid var(--border)' }}>
                {(['exhibits','gallery','reviews'] as const).map(t => (
                  <button key={t} onClick={() => setTab(t)} style={{
                    flex:1, padding:'13px 12px', fontSize:13, fontWeight:500,
                    fontFamily:'var(--font-body)', cursor:'pointer', border:'none',
                    background:'transparent', transition:'all .15s',
                    color:tab===t?'var(--gold)':'var(--text3)',
                    borderBottom:`2px solid ${tab===t?'var(--gold)':'transparent'}`,
                    marginBottom:-1, textTransform:'capitalize',
                  }}>
                    {t==='exhibits'?'🏺 Exhibits':t==='gallery'?'🖼 Gallery':'⭐ Reviews'}
                  </button>
                ))}
              </div>

              <div style={{ padding:20 }}>
                {/* Exhibits */}
                {tab==='exhibits' && (
                  exhibitList.length === 0
                    ? <p style={{ textAlign:'center', padding:'32px 0',
                        color:'var(--text3)', fontSize:14 }}>No exhibits listed</p>
                    : <div style={{ display:'grid',
                        gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:12 }}>
                        {exhibitList.map((ex: any) => (
                          <div key={ex.id} style={{ border:'1px solid var(--border)',
                            borderRadius:12, overflow:'hidden' }}>
                            <div style={{ position:'relative', height:120 }}>
                              {ex.image
                                ? <Image src={imgUrl('exhibit',ex.image)!} alt={ex.title}
                                    fill style={{ objectFit:'cover' }} />
                                : <div style={{ height:'100%', background:'var(--bg3)',
                                    display:'flex', alignItems:'center',
                                    justifyContent:'center', fontSize:36 }}>🏺</div>
                              }
                            </div>
                            <div style={{ padding:'10px 12px' }}>
                              <p style={{ fontSize:13, fontWeight:600, color:'var(--text)',
                                marginBottom:2 }}>{ex.title}</p>
                              {ex.year && (
                                <p style={{ fontSize:11, color:'var(--text3)' }}>{ex.year}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                )}

                {/* Gallery */}
                {tab==='gallery' && (
                  galleryList.length === 0
                    ? <p style={{ textAlign:'center', padding:'32px 0',
                        color:'var(--text3)', fontSize:14 }}>No gallery images</p>
                    : <div style={{ display:'grid',
                        gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))', gap:10 }}>
                        {galleryList.map((g: any) => (
                          <div key={g.id} style={{ borderRadius:10, overflow:'hidden',
                            position:'relative', height:120 }}>
                            <Image src={imgUrl('gallery',g.image_url)!}
                              alt={g.caption||''} fill style={{ objectFit:'cover' }} />
                          </div>
                        ))}
                      </div>
                )}

                {/* Reviews */}
                {tab==='reviews' && (
                  <div>
                    {/* Add review */}
                    {ok && (
                      <div style={{ marginBottom:20, padding:'16px',
                        background:'var(--bg2)', borderRadius:12,
                        border:'1px solid var(--border)' }}>
                        <p style={{ fontSize:13, fontWeight:600, color:'var(--text)',
                          marginBottom:10 }}>Write a Review</p>
                        <div style={{ display:'flex', gap:4, marginBottom:10 }}>
                          {[1,2,3,4,5].map(s => (
                            <button key={s} onClick={() => setRating(s)} style={{
                              background:'none', border:'none', cursor:'pointer',
                              fontSize:22, padding:2,
                            }}>
                              {s <= rating ? '⭐' : '☆'}
                            </button>
                          ))}
                        </div>
                        <textarea value={comment} onChange={e => setComment(e.target.value)}
                          rows={2} className="inp" style={{ resize:'none', fontSize:13,
                            marginBottom:10 }}
                          placeholder="Share your experience…" />
                        <button onClick={() => reviewMu.mutate()}
                          disabled={reviewMu.isPending}
                          style={{
                            padding:'8px 18px', borderRadius:9, fontSize:13, fontWeight:600,
                            border:'none', cursor:'pointer', background:'var(--gold)',
                            color:'#000', fontFamily:'var(--font-body)',
                          }}>Submit Review</button>
                      </div>
                    )}

                    {reviewList.length === 0
                      ? <p style={{ textAlign:'center', padding:'20px 0',
                          color:'var(--text3)', fontSize:14 }}>No reviews yet. Be the first!</p>
                      : reviewList.map((rv: any) => (
                        <div key={rv.id} style={{ padding:'14px 0',
                          borderBottom:'1px solid var(--border)' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:6 }}>
                            {Array.from({length:5}).map((_,i) => (
                              <span key={i} style={{ color:i<rv.rating?'var(--gold)':'var(--border2)',
                                fontSize:14 }}>★</span>
                            ))}
                            <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>
                              {rv.rating}/5
                            </span>
                          </div>
                          {rv.comment && (
                            <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>
                              {rv.comment}
                            </p>
                          )}
                        </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right — Info card */}
          <div style={{ position:'sticky', top:84 }}>
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:20, overflow:'hidden', boxShadow:'0 8px 32px rgba(0,0,0,.1)' }}>
              <div style={{ background:'linear-gradient(135deg, #1a2a3a 0%, #2a3a4a 100%)',
                padding:'18px 22px' }}>
                <p style={{ fontFamily:'var(--font-display)', fontSize:22,
                  fontWeight:600, color:'#fff', marginBottom:4 }}>Visit Info</p>
                {m.ticket_price && (
                  <div style={{ display:'flex', alignItems:'flex-end', gap:4 }}>
                    <span style={{ fontFamily:'var(--font-display)', fontSize:28,
                      fontWeight:700, color:'var(--gold)' }}>{money(m.ticket_price)}</span>
                    <span style={{ fontSize:12, color:'rgba(255,255,255,.6)',
                      marginBottom:5 }}>/person</span>
                  </div>
                )}
                {!m.ticket_price && (
                  <p style={{ fontSize:20, fontWeight:700, color:'var(--gold)' }}>Free Entry</p>
                )}
              </div>

              <div style={{ padding:20 }}>
                <div style={{ display:'flex', flexDirection:'column', gap:12, marginBottom:18 }}>
                  {m.working_hours && (
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <Clock size={15} color="var(--gold)" />
                      <span style={{ fontSize:13, color:'var(--text2)' }}>{m.working_hours}</span>
                    </div>
                  )}
                  {m.phone && (
                    <a href={`tel:${m.phone}`} style={{
                      display:'flex', alignItems:'center', gap:10,
                      fontSize:13, color:'var(--text2)', textDecoration:'none',
                    }}>
                      <Phone size={15} color="var(--gold)" />
                      {m.phone}
                    </a>
                  )}
                  {m.website && (
                    <a href={m.website} target="_blank" rel="noreferrer" style={{
                      display:'flex', alignItems:'center', gap:10,
                      fontSize:13, color:'var(--gold)', textDecoration:'none',
                    }}>
                      <Globe size={15} color="var(--gold)" />
                      Visit website
                    </a>
                  )}
                </div>

                <button onClick={() => toast.success('Added to your visit list!')}
                  style={{
                    width:'100%', padding:'12px', borderRadius:12, fontSize:14,
                    fontWeight:700, border:'none', cursor:'pointer',
                    background:'var(--gold)', color:'#000', fontFamily:'var(--font-body)',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                    marginBottom:10,
                  }}>
                  <Ticket size={15} />
                  Plan a Visit
                </button>

                <button onClick={() => favMu.mutate()} style={{
                  width:'100%', padding:'10px', borderRadius:12, fontSize:13,
                  fontWeight:500, cursor:'pointer', fontFamily:'var(--font-body)',
                  background:'var(--bg2)', border:'1px solid var(--border)',
                  color:'var(--text2)', display:'flex', alignItems:'center',
                  justifyContent:'center', gap:6,
                }}>
                  <Heart size={14} /> Save to Favorites
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
