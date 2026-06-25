'use client'
import { useEffect, useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/store/auth'
import { users, bookings } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { money, dateStr } from '@/lib/utils'
import toast from 'react-hot-toast'
import {
  User, Star, Calendar, LogOut, Settings,
  Camera, Shield, Bell, CreditCard, Clock,
  CheckCircle, Loader2, Edit3, FileText,
} from 'lucide-react'

const STATUS_STYLE: Record<string, {bg:string;color:string}> = {
  confirmed: { bg:'rgba(39,98,58,.12)',  color:'var(--green)' },
  pending:   { bg:'rgba(245,158,11,.12)',color:'#B45309'      },
  cancelled: { bg:'rgba(192,57,43,.12)', color:'var(--red)'   },
  completed: { bg:'rgba(59,130,246,.12)',color:'#1D4ED8'      },
}

const TABS = ['My Bookings','Favorites','My Reviews'] as const
type Tab = typeof TABS[number]

export default function ProfilePage() {
  const { user, ok, logout, fetchMe } = useAuth()
  const router = useRouter()
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [tab, setTab]       = useState<Tab>('My Bookings')
  const [editing, setEditing] = useState(false)
  const [name, setName]     = useState('')
  const [phone, setPhone]   = useState('')
  const [bio, setBio]       = useState('')

  useEffect(() => {
    if (!ok) { router.push('/auth/login'); return }
    fetchMe()
  }, [ok])

  useEffect(() => {
    if (user) { setName(user.name); setPhone(user.phone || ''); setBio(user.bio || '') }
  }, [user])

  const { data: myBookings, isLoading: bLoading } = useQuery({
    queryKey: ['my-bookings'],
    queryFn:  () => bookings.mine().then(r => r.data),
    enabled:  ok,
  })

  const updateMu = useMutation({
    mutationFn: () => users.update({ name, phone, bio }),
    onSuccess:  () => { fetchMe(); setEditing(false); toast.success('Profile updated!') },
    onError:    () => toast.error('Update failed'),
  })

  const avatarMu = useMutation({
    mutationFn: (f: File) => users.avatar(f),
    onSuccess:  () => { fetchMe(); toast.success('Avatar updated!') },
    onError:    () => toast.error('Upload failed'),
  })

  const cancelMu = useMutation({
    mutationFn: (id: string) => bookings.setStatus(id, 'cancelled'),
    onSuccess:  () => { qc.invalidateQueries({ queryKey:['my-bookings'] }); toast.success('Booking cancelled') },
  })

  const handleLogout = async () => { await logout(); router.push('/') }

  if (!user) return null

  const upcoming = (myBookings || []).filter((b: any) => ['pending','confirmed'].includes(b.status))
  const past     = (myBookings || []).filter((b: any) => ['completed','cancelled'].includes(b.status))

  return (
    <div className="wrap" style={{ paddingTop:48, paddingBottom:80 }}>
      <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:28, alignItems:'start' }}
        className="grid grid-cols-1 lg:grid-cols-profile gap-7">

        {/* ── Sidebar ──────────────────────────────────── */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Avatar card */}
          <div style={{
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:20, padding:24, textAlign:'center',
          }}>
            <div style={{ position:'relative', display:'inline-block', marginBottom:14 }}>
              <div style={{
                width:80, height:80, borderRadius:18, overflow:'hidden',
                background:'var(--gold)', margin:'0 auto',
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                {user.avatar
                  ? <Image src={imgUrl('avatars',user.avatar)!} alt={user.name}
                      width={80} height={80} style={{ objectFit:'cover' }} />
                  : <span style={{ fontFamily:'var(--font-display)', fontSize:32,
                      fontWeight:600, color:'#000' }}>
                      {user.name[0].toUpperCase()}
                    </span>
                }
              </div>
              <button onClick={() => fileRef.current?.click()} style={{
                position:'absolute', bottom:-4, right:-4,
                width:28, height:28, borderRadius:8, background:'var(--gold)',
                border:'2px solid var(--bg)', cursor:'pointer',
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <Camera size={12} color="#000" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) avatarMu.mutate(f) }} />
            </div>

            <h2 style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:600,
              color:'var(--text)', marginBottom:4 }}>{user.name}</h2>
            <span className="tag tag-gold" style={{ fontSize:11 }}>
              <Star size={10} fill="var(--gold)" /> Pro Traveler
            </span>
            <p style={{ fontSize:12, color:'var(--text3)', marginTop:8 }}>
              Member since {new Date().getFullYear()}
            </p>

            {/* Stats */}
            <div style={{
              display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8,
              marginTop:16, paddingTop:16, borderTop:'1px solid var(--border)',
            }}>
              {[
                { label:'Trips',   val: myBookings?.length || 0 },
                { label:'Saved',   val: 0 },
                { label:'Reviews', val: 0 },
              ].map(({ label, val }) => (
                <div key={label}>
                  <p style={{ fontFamily:'var(--font-display)', fontSize:20,
                    fontWeight:600, color:'var(--text)' }}>{val}</p>
                  <p style={{ fontSize:10, color:'var(--text3)',
                    textTransform:'uppercase', letterSpacing:'0.06em' }}>{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Menu */}
          <div style={{
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:16, padding:'8px',
          }}>
            <p style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
              letterSpacing:'0.08em', color:'var(--text3)', padding:'8px 12px' }}>Account</p>
            {[
              { icon:User,        label:'Personal Info',     action: () => setEditing(true) },
              { icon:CreditCard,  label:'Payment Methods',   action: () => {} },
              { icon:Bell,        label:'Notifications',     action: () => {} },
              { icon:Shield,      label:'Security & Privacy',action: () => {} },
              { icon:Settings,    label:'Preferences',       action: () => {} },
            ].map(({ icon:Icon, label, action }) => (
              <button key={label} onClick={action} style={{
                width:'100%', display:'flex', alignItems:'center', gap:10,
                padding:'10px 12px', borderRadius:10, fontSize:13,
                color:'var(--text2)', background:'none', border:'none',
                cursor:'pointer', fontFamily:'var(--font-body)',
                transition:'all .12s',
              }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = 'var(--bg2)'
                  ;(e.currentTarget as HTMLElement).style.color = 'var(--text)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent'
                  ;(e.currentTarget as HTMLElement).style.color = 'var(--text2)'
                }}>
                <Icon size={15} />
                {label}
              </button>
            ))}
            <div style={{ height:1, background:'var(--border)', margin:'4px 12px' }} />
            <button onClick={handleLogout} style={{
              width:'100%', display:'flex', alignItems:'center', gap:10,
              padding:'10px 12px', borderRadius:10, fontSize:13,
              color:'var(--red)', background:'none', border:'none',
              cursor:'pointer', fontFamily:'var(--font-body)',
              transition:'background .12s',
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(192,57,43,.08)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
              <LogOut size={15} />
              Log Out
            </button>
          </div>
        </div>

        {/* ── Main content ─────────────────────────────── */}
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          {/* Edit form */}
          {editing && (
            <div style={{
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:18, padding:24,
            }}>
              <div style={{ display:'flex', justifyContent:'space-between',
                alignItems:'center', marginBottom:20 }}>
                <h3 style={{ fontFamily:'var(--font-display)', fontSize:20,
                  fontWeight:600, color:'var(--text)' }}>Edit Profile</h3>
                <button onClick={() => setEditing(false)}
                  style={{ fontSize:13, color:'var(--text3)', background:'none',
                    border:'none', cursor:'pointer', fontFamily:'var(--font-body)' }}>
                  Cancel
                </button>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div>
                  <label style={{ fontSize:12, fontWeight:500, color:'var(--text2)',
                    display:'block', marginBottom:5 }}>Full Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} className="inp" />
                </div>
                <div>
                  <label style={{ fontSize:12, fontWeight:500, color:'var(--text2)',
                    display:'block', marginBottom:5 }}>Phone</label>
                  <input value={phone} onChange={e => setPhone(e.target.value)}
                    placeholder="+1 234 567 890" className="inp" />
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={{ fontSize:12, fontWeight:500, color:'var(--text2)',
                    display:'block', marginBottom:5 }}>Bio</label>
                  <textarea value={bio} onChange={e => setBio(e.target.value)}
                    rows={3} className="inp" style={{ resize:'none' }}
                    placeholder="Tell us about yourself…" />
                </div>
              </div>
              <button onClick={() => updateMu.mutate()} disabled={updateMu.isPending}
                className="btn btn-gold" style={{ marginTop:16, padding:'10px 24px', fontSize:14 }}>
                {updateMu.isPending
                  ? <Loader2 size={14} style={{ animation:'spin 1s linear infinite' }} />
                  : 'Save Changes'}
              </button>
            </div>
          )}

          {/* Tabs */}
          <div style={{
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:18, overflow:'hidden',
          }}>
            {/* Tab bar */}
            <div style={{ display:'flex', borderBottom:'1px solid var(--border)' }}>
              {TABS.map(t => (
                <button key={t} onClick={() => setTab(t)} style={{
                  flex:1, padding:'14px 12px', fontSize:13, fontWeight:500,
                  fontFamily:'var(--font-body)', cursor:'pointer', border:'none',
                  background:'transparent', transition:'all .15s',
                  color:tab===t?'var(--gold)':'var(--text3)',
                  borderBottom:`2px solid ${tab===t?'var(--gold)':'transparent'}`,
                  marginBottom:-1,
                }}>
                  {t}
                </button>
              ))}
            </div>

            <div style={{ padding:24 }}>
              {/* MY BOOKINGS */}
              {tab === 'My Bookings' && (
                <div>
                  {/* Upcoming */}
                  <div style={{ marginBottom:28 }}>
                    <p style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                      letterSpacing:'0.08em', color:'var(--text3)', marginBottom:14,
                      display:'flex', alignItems:'center', gap:6 }}>
                      <Clock size={12} /> Upcoming Itinerary
                    </p>
                    {bLoading ? (
                      [1,2].map(i => <div key={i} className="skel"
                        style={{ height:72, borderRadius:12, marginBottom:10 }} />)
                    ) : upcoming.length === 0 ? (
                      <div style={{ textAlign:'center', padding:'28px 0', color:'var(--text3)' }}>
                        <Calendar size={28} style={{ margin:'0 auto 8px' }} />
                        <p style={{ fontSize:14 }}>No upcoming bookings</p>
                        <Link href="/guides" className="btn btn-gold"
                          style={{ marginTop:12, padding:'8px 18px', fontSize:13 }}>
                          Find a Guide
                        </Link>
                      </div>
                    ) : upcoming.map((b: any) => {
                      const s = STATUS_STYLE[b.status] || STATUS_STYLE.pending
                      return (
                        <div key={b.id} style={{
                          display:'flex', alignItems:'center', gap:14,
                          padding:'14px 16px', borderRadius:14,
                          border:'1px solid var(--border)',
                          marginBottom:10, transition:'border-color .15s',
                        }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor='var(--gold)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor='var(--border)'}>
                          <div style={{
                            width:44, height:44, borderRadius:12,
                            background:'rgba(201,162,0,.1)', flexShrink:0,
                            display:'flex', alignItems:'center', justifyContent:'center',
                          }}>
                            <User size={18} color="var(--gold)" />
                          </div>
                          <div style={{ flex:1, minWidth:0 }}>
                            <p style={{ fontWeight:600, fontSize:14, color:'var(--text)',
                              marginBottom:3 }}>Guide Tour</p>
                            <p style={{ fontSize:12, color:'var(--text3)',
                              display:'flex', alignItems:'center', gap:5 }}>
                              <Calendar size={11} />
                              {dateStr(b.tour_date)} · {b.days} day{b.days>1?'s':''}
                            </p>
                            {b.total_price && (
                              <p style={{ fontSize:12, fontWeight:700,
                                color:'var(--gold)', marginTop:2 }}>
                                {money(b.total_price)}
                              </p>
                            )}
                          </div>
                          <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
                            <span style={{
                              fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:6,
                              background:s.bg, color:s.color, textTransform:'capitalize',
                              display:'flex', alignItems:'center', gap:4,
                            }}>
                              {b.status==='confirmed' && <CheckCircle size={10} />}
                              {b.status}
                            </span>
                            {b.status==='pending' && (
                              <button onClick={() => cancelMu.mutate(b.id)}
                                style={{ fontSize:12, color:'var(--red)', background:'none',
                                  border:'none', cursor:'pointer', fontFamily:'var(--font-body)' }}>
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Past */}
                  {past.length > 0 && (
                    <div>
                      <p style={{ fontSize:11, fontWeight:600, textTransform:'uppercase',
                        letterSpacing:'0.08em', color:'var(--text3)', marginBottom:14 }}>
                        Past Experiences
                      </p>
                      {past.map((b: any) => {
                        const s = STATUS_STYLE[b.status] || STATUS_STYLE.completed
                        return (
                          <div key={b.id} style={{
                            display:'flex', alignItems:'center', gap:14, padding:'12px 16px',
                            borderRadius:14, border:'1px solid var(--border)',
                            marginBottom:8, opacity:.7,
                          }}>
                            <div style={{ width:40, height:40, borderRadius:11,
                              background:'var(--bg2)', flexShrink:0,
                              display:'flex', alignItems:'center', justifyContent:'center' }}>
                              <User size={16} color="var(--text3)" />
                            </div>
                            <div style={{ flex:1 }}>
                              <p style={{ fontWeight:600, fontSize:13, color:'var(--text)' }}>Guide Tour</p>
                              <p style={{ fontSize:12, color:'var(--text3)' }}>{dateStr(b.tour_date)}</p>
                            </div>
                            <span style={{
                              fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:6,
                              background:s.bg, color:s.color, textTransform:'capitalize',
                            }}>{b.status}</span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* FAVORITES */}
              {tab === 'Favorites' && (
                <div style={{ textAlign:'center', padding:'48px 0' }}>
                  <Star size={36} color="var(--text3)"
                    style={{ margin:'0 auto 12px' }} />
                  <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>
                    No favorites yet
                  </p>
                  <p style={{ fontSize:13, color:'var(--text3)' }}>
                    Save museums, restaurants, and more to find them easily later.
                  </p>
                </div>
              )}

              {/* MY REVIEWS */}
              {tab === 'My Reviews' && (
                <div style={{ textAlign:'center', padding:'48px 0' }}>
                  <FileText size={36} color="var(--text3)"
                    style={{ margin:'0 auto 12px' }} />
                  <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>
                    No reviews yet
                  </p>
                  <p style={{ fontSize:13, color:'var(--text3)' }}>
                    Share your experiences to help other travelers.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
