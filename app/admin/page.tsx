'use client'
import { useQuery } from '@tanstack/react-query'
import { guides, hotels, restaurants, museums, events, users } from '@/lib/services'
import { money } from '@/lib/utils'
import Link from 'next/link'
import {
  Users, Hotel, UtensilsCrossed, Compass,
  Landmark, Calendar, TrendingUp, ArrowRight,
  CheckCircle, Clock, XCircle,
} from 'lucide-react'

function StatCard({ label, value, icon: Icon, color, href, loading }: any) {
  return (
    <Link href={href} style={{ textDecoration:'none' }}>
      <div style={{
        background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, padding:20, transition:'all .18s', cursor:'pointer',
      }}
        onMouseEnter={e => {
          ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--gold)'
          ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
          ;(e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,.1)'
        }}
        onMouseLeave={e => {
          ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
          ;(e.currentTarget as HTMLElement).style.transform = 'none'
          ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
        }}
      >
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:16 }}>
          <div style={{
            width:42, height:42, borderRadius:11,
            background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <Icon size={20} color={color} />
          </div>
          <ArrowRight size={14} color="var(--text3)" />
        </div>
        {loading ? (
          <div className="skel" style={{ height:28, width:60, marginBottom:6 }} />
        ) : (
          <p style={{
            fontFamily:'var(--font-display)', fontSize:28, fontWeight:700,
            color:'var(--text)', marginBottom:4, lineHeight:1,
          }}>{value}</p>
        )}
        <p style={{ fontSize:13, color:'var(--text3)' }}>{label}</p>
      </div>
    </Link>
  )
}

export default function AdminDashboard() {
  const { data: usersD,   isLoading: u } = useQuery({ queryKey:['adm-users'],   queryFn:() => users.list({ limit:1 }).then(r => r.data) })
  const { data: guidesD,  isLoading: g } = useQuery({ queryKey:['adm-guides'],  queryFn:() => guides.list({ limit:1 }).then(r => r.data) })
  const { data: hotelsD,  isLoading: h } = useQuery({ queryKey:['adm-hotels'],  queryFn:() => hotels.list({ limit:1 }).then(r => r.data) })
  const { data: restsD,   isLoading: r } = useQuery({ queryKey:['adm-rests'],   queryFn:() => restaurants.list({ limit:1 }).then(r => r.data) })
  const { data: museumsD, isLoading: m } = useQuery({ queryKey:['adm-museums'], queryFn:() => museums.list({ limit:1 }).then(r => r.data) })
  const { data: eventsD,  isLoading: ev} = useQuery({ queryKey:['adm-events'],  queryFn:() => events.list({ limit:1 }).then(r => r.data) })

  // Recent data
  const { data: recentUsers } = useQuery({ queryKey:['adm-recent-users'], queryFn:() => users.list({ limit:6, order:'desc' }).then(r => r.data) })
  const { data: recentBookings } = useQuery({ queryKey:['adm-recent-bk'], queryFn:() => import('@/lib/services').then(m => m.bookings.mine().then(r => r.data)) })

  const STATS = [
    { label:'Total Users',       value: usersD?.meta?.total   || 0, icon:Users,          color:'#3B82F6', href:'/admin/users',       loading:u  },
    { label:'Active Guides',     value: guidesD?.meta?.total  || 0, icon:Compass,        color:'#8B5CF6', href:'/admin/guides',      loading:g  },
    { label:'Hotels',            value: hotelsD?.meta?.total  || 0, icon:Hotel,          color:'#EC4899', href:'/admin/hotels',      loading:h  },
    { label:'Restaurants',       value: restsD?.meta?.total   || 0, icon:UtensilsCrossed,color:'#F59E0B', href:'/admin/restaurants', loading:r  },
    { label:'Museums',           value: museumsD?.meta?.total || 0, icon:Landmark,         color:'#10B981', href:'/admin/museums',     loading:m  },
    { label:'Events',            value: eventsD?.meta?.total  || 0, icon:Calendar,       color:'#EF4444', href:'/admin/events',      loading:ev },
  ]

  const recentUserList: any[] = recentUsers?.data || []

  const ROLE_LABELS: Record<number, string> = { 0:'Tourist', 1:'Business', 2:'Guide', 3:'Admin', 4:'Superadmin' }
  const ROLE_COLORS: Record<number, string> = { 0:'var(--text3)', 1:'#F59E0B', 2:'#8B5CF6', 3:'#3B82F6', 4:'#EF4444' }

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:600,
          color:'var(--text)', marginBottom:4 }}>Dashboard</h1>
        <p style={{ fontSize:14, color:'var(--text3)' }}>Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats grid */}
      <div style={{
        display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))',
        gap:14, marginBottom:32,
      }}>
        {STATS.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Recent Users */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16 }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)',
            display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h2 style={{ fontSize:15, fontWeight:600, color:'var(--text)' }}>Recent Users</h2>
            <Link href="/admin/users" style={{ fontSize:12, color:'var(--gold)',
              textDecoration:'none', fontWeight:600 }}>View all →</Link>
          </div>
          <div style={{ padding:'8px 0' }}>
            {recentUserList.length === 0 ? (
              <p style={{ fontSize:13, color:'var(--text3)', textAlign:'center', padding:'24px' }}>
                No users yet
              </p>
            ) : recentUserList.map((u: any) => (
              <div key={u.id} className="adm-row" style={{
                display:'flex', alignItems:'center', gap:12,
                padding:'10px 20px', transition:'background .12s',
              }}>
                <div style={{
                  width:34, height:34, borderRadius:9, background:'var(--gold)',
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                }}>
                  <span style={{ fontFamily:'var(--font-display)', fontSize:14,
                    fontWeight:600, color:'#000' }}>{u.name[0].toUpperCase()}</span>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:13, fontWeight:600, color:'var(--text)',
                    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.name}</p>
                  <p style={{ fontSize:11, color:'var(--text3)', overflow:'hidden',
                    textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.email}</p>
                </div>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:3 }}>
                  <span style={{
                    fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:5,
                    background:`${ROLE_COLORS[u.role]}18`, color:ROLE_COLORS[u.role],
                  }}>{ROLE_LABELS[u.role]}</span>
                  <span style={{ fontSize:10, color:u.is_verified?'var(--green)':'var(--red)' }}>
                    {u.is_verified ? '✓ Verified' : '✗ Unverified'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16 }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
            <h2 style={{ fontSize:15, fontWeight:600, color:'var(--text)' }}>Quick Actions</h2>
          </div>
          <div style={{ padding:16, display:'flex', flexDirection:'column', gap:10 }}>
            {[
              { label:'Approve Pending Users', href:'/admin/users?filter=pending',         color:'#F59E0B', icon:Clock },
              { label:'Manage Bookings',        href:'/admin/bookings',                     color:'#3B82F6', icon:CheckCircle },
              { label:'Review Events',          href:'/admin/events',                       color:'#10B981', icon:Calendar },
              { label:'Add New Guide',          href:'/admin/guides?action=new',            color:'#8B5CF6', icon:Compass },
              { label:'Add New Hotel',          href:'/admin/hotels?action=new',            color:'#EC4899', icon:Hotel },
              { label:'Add Menu Item',          href:'/admin/menu?action=new',              color:'#EF4444', icon:UtensilsCrossed },
            ].map(({ label, href, color, icon:Icon }) => (
              <Link key={label} href={href} style={{
                display:'flex', alignItems:'center', gap:12, padding:'11px 14px',
                borderRadius:11, border:'1px solid var(--border)',
                textDecoration:'none', transition:'all .15s',
              }}
                onMouseEnter={e => {
                  ;(e.currentTarget as HTMLElement).style.borderColor = color
                  ;(e.currentTarget as HTMLElement).style.background = `${color}10`
                }}
                onMouseLeave={e => {
                  ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                  ;(e.currentTarget as HTMLElement).style.background = 'transparent'
                }}
              >
                <div style={{ width:30, height:30, borderRadius:8, background:`${color}15`,
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Icon size={14} color={color} />
                </div>
                <span style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{label}</span>
                <ArrowRight size={13} color="var(--text3)" style={{ marginLeft:'auto' }} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// 'use client'
// import { useQuery } from '@tanstack/react-query'
// import { guides, hotels, restaurants, museums, events, users } from '@/lib/services'
// import { money } from '@/lib/utils'
// import Link from 'next/link'
// import {
//   Users, Hotel, UtensilsCrossed, Compass,
//   Museum, Calendar, TrendingUp, ArrowRight,
//   CheckCircle, Clock, XCircle,
// } from 'lucide-react'

// function StatCard({ label, value, icon: Icon, color, href, loading }: any) {
//   return (
//     <Link href={href} style={{ textDecoration:'none' }}>
//       <div style={{
//         background:'var(--surface)', border:'1px solid var(--border)',
//         borderRadius:16, padding:20, transition:'all .18s', cursor:'pointer',
//       }}
//         onMouseEnter={e => {
//           ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--gold)'
//           ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
//           ;(e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,.1)'
//         }}
//         onMouseLeave={e => {
//           ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
//           ;(e.currentTarget as HTMLElement).style.transform = 'none'
//           ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
//         }}
//       >
//         <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:16 }}>
//           <div style={{
//             width:42, height:42, borderRadius:11,
//             background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center',
//           }}>
//             <Icon size={20} color={color} />
//           </div>
//           <ArrowRight size={14} color="var(--text3)" />
//         </div>
//         {loading ? (
//           <div className="skel" style={{ height:28, width:60, marginBottom:6 }} />
//         ) : (
//           <p style={{
//             fontFamily:'var(--font-display)', fontSize:28, fontWeight:700,
//             color:'var(--text)', marginBottom:4, lineHeight:1,
//           }}>{value}</p>
//         )}
//         <p style={{ fontSize:13, color:'var(--text3)' }}>{label}</p>
//       </div>
//     </Link>
//   )
// }

// export default function AdminDashboard() {
//   const { data: usersD,   isLoading: u } = useQuery({ queryKey:['adm-users'],   queryFn:() => users.list({ limit:1 }).then(r => r.data) })
//   const { data: guidesD,  isLoading: g } = useQuery({ queryKey:['adm-guides'],  queryFn:() => guides.list({ limit:1 }).then(r => r.data) })
//   const { data: hotelsD,  isLoading: h } = useQuery({ queryKey:['adm-hotels'],  queryFn:() => hotels.list({ limit:1 }).then(r => r.data) })
//   const { data: restsD,   isLoading: r } = useQuery({ queryKey:['adm-rests'],   queryFn:() => restaurants.list({ limit:1 }).then(r => r.data) })
//   const { data: museumsD, isLoading: m } = useQuery({ queryKey:['adm-museums'], queryFn:() => museums.list({ limit:1 }).then(r => r.data) })
//   const { data: eventsD,  isLoading: ev} = useQuery({ queryKey:['adm-events'],  queryFn:() => events.list({ limit:1 }).then(r => r.data) })

//   // Recent data
//   const { data: recentUsers } = useQuery({ queryKey:['adm-recent-users'], queryFn:() => users.list({ limit:6, order:'desc' }).then(r => r.data) })
//   const { data: recentBookings } = useQuery({ queryKey:['adm-recent-bk'], queryFn:() => import('@/lib/services').then(m => m.bookings.mine().then(r => r.data)) })

//   const STATS = [
//     { label:'Total Users',       value: usersD?.meta?.total   || 0, icon:Users,          color:'#3B82F6', href:'/admin/users',       loading:u  },
//     { label:'Active Guides',     value: guidesD?.meta?.total  || 0, icon:Compass,        color:'#8B5CF6', href:'/admin/guides',      loading:g  },
//     { label:'Hotels',            value: hotelsD?.meta?.total  || 0, icon:Hotel,          color:'#EC4899', href:'/admin/hotels',      loading:h  },
//     { label:'Restaurants',       value: restsD?.meta?.total   || 0, icon:UtensilsCrossed,color:'#F59E0B', href:'/admin/restaurants', loading:r  },
//     { label:'Museums',           value: museumsD?.meta?.total || 0, icon:Museum,         color:'#10B981', href:'/admin/museums',     loading:m  },
//     { label:'Events',            value: eventsD?.meta?.total  || 0, icon:Calendar,       color:'#EF4444', href:'/admin/events',      loading:ev },
//   ]

//   const recentUserList: any[] = recentUsers?.data || []

//   const ROLE_LABELS: Record<number, string> = { 0:'Tourist', 1:'Business', 2:'Guide', 3:'Admin', 4:'Superadmin' }
//   const ROLE_COLORS: Record<number, string> = { 0:'var(--text3)', 1:'#F59E0B', 2:'#8B5CF6', 3:'#3B82F6', 4:'#EF4444' }

//   return (
//     <div>
//       <div style={{ marginBottom:28 }}>
//         <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:600,
//           color:'var(--text)', marginBottom:4 }}>Dashboard</h1>
//         <p style={{ fontSize:14, color:'var(--text3)' }}>Welcome back! Here's what's happening.</p>
//       </div>

//       {/* Stats grid */}
//       <div style={{
//         display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))',
//         gap:14, marginBottom:32,
//       }}>
//         {STATS.map(s => <StatCard key={s.label} {...s} />)}
//       </div>

//       <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
//         {/* Recent Users */}
//         <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16 }}>
//           <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)',
//             display:'flex', justifyContent:'space-between', alignItems:'center' }}>
//             <h2 style={{ fontSize:15, fontWeight:600, color:'var(--text)' }}>Recent Users</h2>
//             <Link href="/admin/users" style={{ fontSize:12, color:'var(--gold)',
//               textDecoration:'none', fontWeight:600 }}>View all →</Link>
//           </div>
//           <div style={{ padding:'8px 0' }}>
//             {recentUserList.length === 0 ? (
//               <p style={{ fontSize:13, color:'var(--text3)', textAlign:'center', padding:'24px' }}>
//                 No users yet
//               </p>
//             ) : recentUserList.map((u: any) => (
//               <div key={u.id} className="adm-row" style={{
//                 display:'flex', alignItems:'center', gap:12,
//                 padding:'10px 20px', transition:'background .12s',
//               }}>
//                 <div style={{
//                   width:34, height:34, borderRadius:9, background:'var(--gold)',
//                   display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
//                 }}>
//                   <span style={{ fontFamily:'var(--font-display)', fontSize:14,
//                     fontWeight:600, color:'#000' }}>{u.name[0].toUpperCase()}</span>
//                 </div>
//                 <div style={{ flex:1, minWidth:0 }}>
//                   <p style={{ fontSize:13, fontWeight:600, color:'var(--text)',
//                     overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.name}</p>
//                   <p style={{ fontSize:11, color:'var(--text3)', overflow:'hidden',
//                     textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.email}</p>
//                 </div>
//                 <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:3 }}>
//                   <span style={{
//                     fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:5,
//                     background:`${ROLE_COLORS[u.role]}18`, color:ROLE_COLORS[u.role],
//                   }}>{ROLE_LABELS[u.role]}</span>
//                   <span style={{ fontSize:10, color:u.is_verified?'var(--green)':'var(--red)' }}>
//                     {u.is_verified ? '✓ Verified' : '✗ Unverified'}
//                   </span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Quick Actions */}
//         <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16 }}>
//           <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
//             <h2 style={{ fontSize:15, fontWeight:600, color:'var(--text)' }}>Quick Actions</h2>
//           </div>
//           <div style={{ padding:16, display:'flex', flexDirection:'column', gap:10 }}>
//             {[
//               { label:'Approve Pending Users', href:'/admin/users?filter=pending',         color:'#F59E0B', icon:Clock },
//               { label:'Manage Bookings',        href:'/admin/bookings',                     color:'#3B82F6', icon:CheckCircle },
//               { label:'Review Events',          href:'/admin/events',                       color:'#10B981', icon:Calendar },
//               { label:'Add New Guide',          href:'/admin/guides?action=new',            color:'#8B5CF6', icon:Compass },
//               { label:'Add New Hotel',          href:'/admin/hotels?action=new',            color:'#EC4899', icon:Hotel },
//               { label:'Add Menu Item',          href:'/admin/menu?action=new',              color:'#EF4444', icon:UtensilsCrossed },
//             ].map(({ label, href, color, icon:Icon }) => (
//               <Link key={label} href={href} style={{
//                 display:'flex', alignItems:'center', gap:12, padding:'11px 14px',
//                 borderRadius:11, border:'1px solid var(--border)',
//                 textDecoration:'none', transition:'all .15s',
//               }}
//                 onMouseEnter={e => {
//                   ;(e.currentTarget as HTMLElement).style.borderColor = color
//                   ;(e.currentTarget as HTMLElement).style.background = `${color}10`
//                 }}
//                 onMouseLeave={e => {
//                   ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
//                   ;(e.currentTarget as HTMLElement).style.background = 'transparent'
//                 }}
//               >
//                 <div style={{ width:30, height:30, borderRadius:8, background:`${color}15`,
//                   display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
//                   <Icon size={14} color={color} />
//                 </div>
//                 <span style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{label}</span>
//                 <ArrowRight size={13} color="var(--text3)" style={{ marginLeft:'auto' }} />
//               </Link>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
