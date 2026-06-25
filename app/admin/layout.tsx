'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/store/auth'
import { useTheme } from 'next-themes'
import {
  LayoutDashboard, Users, Hotel, UtensilsCrossed,
  Compass, Landmark, Calendar, MapPin, BookOpen,
  ShoppingBag, Menu, Sun, Moon, LogOut, Compass as Logo,
  ChevronRight, Bell,
} from 'lucide-react'

const NAV = [
  { href:'/admin',             label:'Dashboard',    icon:LayoutDashboard },
  { href:'/admin/users',       label:'Users',        icon:Users           },
  { href:'/admin/guides',      label:'Guides',       icon:Compass         },
  { href:'/admin/bookings',    label:'Bookings',     icon:BookOpen        },
  { href:'/admin/hotels',      label:'Hotels',       icon:Hotel           },
  { href:'/admin/restaurants', label:'Restaurants',  icon:UtensilsCrossed },
  { href:'/admin/museums',     label:'Museums',      icon:Landmark        },
  { href:'/admin/events',      label:'Events',       icon:Calendar        },
  { href:'/admin/attractions', label:'Attractions',  icon:MapPin          },
  { href:'/admin/menu',        label:'Menu Catalog', icon:ShoppingBag     },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path   = usePathname()
  const router = useRouter()
  const { user, ok, logout, fetchMe } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mob,      setMob]      = useState(false)
  const [mounted,  setMounted]  = useState(false)
  // Zustand persist hydration guard - localStorage o'qilib bo'lguncha kutamiz
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setMounted(true)
    // 80ms - Zustand localStorage dan yuklab bo'lishiga yetarli
    const t = setTimeout(() => setHydrated(true), 80)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    if (!ok) {
      router.push('/auth/login')
      return
    }
    fetchMe()
  }, [hydrated, ok])

  useEffect(() => {
    if (!hydrated) return
    if (user && user.role < 3) router.push('/')
  }, [hydrated, user])

  const handleLogout = async () => { await logout(); router.push('/') }

  // Hydration tugamagan
  if (!hydrated) return (
    <Spinner text="Loading…" />
  )

  // Token yo'q yoki ruxsat yo'q — redirect kutilmoqda
  if (!ok || !user || user.role < 3) return (
    <Spinner text="Redirecting…" />
  )

  function Sidebar() {
    return (
      <aside style={{
        width:230, flexShrink:0, background:'var(--surface)',
        borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column',
        height:'100vh', position:'sticky', top:0, overflowY:'auto',
      }}>
        <div style={{ padding:'20px 20px 16px', borderBottom:'1px solid var(--border)',
          display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:30, height:30, borderRadius:8, background:'var(--gold)',
            display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <Logo size={14} color="#000" strokeWidth={2.5} />
          </div>
          <div>
            <p style={{ fontFamily:'var(--font-display)', fontSize:15, fontWeight:600,
              color:'var(--text)', lineHeight:1 }}>GuideConnect</p>
            <p style={{ fontSize:10, color:'var(--text3)', marginTop:2 }}>Admin Panel</p>
          </div>
        </div>

        <nav style={{ flex:1, padding:'12px 10px' }}>
          {NAV.map(({ href, label, icon:Icon }) => {
            const active = href === '/admin' ? path === href : path.startsWith(href)
            return (
              <Link key={href} href={href} style={{
                display:'flex', alignItems:'center', gap:10,
                padding:'9px 12px', borderRadius:10, marginBottom:2,
                textDecoration:'none', fontSize:13, fontWeight:500,
                background: active ? 'var(--gold)' : 'transparent',
                color: active ? '#000' : 'var(--text2)',
                transition:'all .15s',
              }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--bg2)' }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                <Icon size={15} />
                {label}
                {active && <ChevronRight size={13} style={{ marginLeft:'auto' }} />}
              </Link>
            )
          })}
        </nav>

        <div style={{ padding:'14px 16px', borderTop:'1px solid var(--border)',
          display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:8, background:'var(--gold)',
            display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <span style={{ fontFamily:'var(--font-display)', fontSize:15,
              fontWeight:600, color:'#000' }}>
              {user!.name[0].toUpperCase()}
            </span>
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <p style={{ fontSize:12, fontWeight:600, color:'var(--text)',
              overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user!.name}
            </p>
            <p style={{ fontSize:10, color:'var(--text3)' }}>
              {user!.role >= 4 ? 'Superadmin' : 'Admin'}
            </p>
          </div>
          <button onClick={handleLogout} title="Sign Out" style={{
            background:'none', border:'none', cursor:'pointer',
            color:'var(--text3)', padding:4, borderRadius:6,
            display:'flex', alignItems:'center',
          }}>
            <LogOut size={14} />
          </button>
        </div>
      </aside>
    )
  }

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        .adm-row:hover  { background: var(--bg2) !important; }
        .adm-btn:hover  { opacity: 0.82; }
        .adm-card       { background:var(--surface); border:1px solid var(--border); border-radius:14px; }
      `}</style>

      <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
        <div className="hidden md:flex">
          <Sidebar />
        </div>

        {mob && (
          <>
            <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:40 }}
              onClick={() => setMob(false)} />
            <div style={{ position:'fixed', left:0, top:0, bottom:0, zIndex:50, width:230 }}>
              <Sidebar />
            </div>
          </>
        )}

        <div style={{ flex:1, minWidth:0, display:'flex', flexDirection:'column' }}>
          <header style={{
            height:56, background:'var(--surface)', borderBottom:'1px solid var(--border)',
            display:'flex', alignItems:'center', justifyContent:'space-between',
            padding:'0 24px', position:'sticky', top:0, zIndex:30,
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <button onClick={() => setMob(!mob)} className="md:hidden" style={{
                background:'none', border:'none', cursor:'pointer',
                color:'var(--text)', display:'flex', alignItems:'center', padding:4,
              }}>
                <Menu size={18} />
              </button>
              <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:13 }}>
                <Link href="/admin" style={{ color:'var(--text3)', textDecoration:'none' }}>Admin</Link>
                {path !== '/admin' && (
                  <>
                    <span style={{ color:'var(--text3)' }}>/</span>
                    <span style={{ color:'var(--text)', fontWeight:500, textTransform:'capitalize' }}>
                      {path.split('/').pop()}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <button style={{
                width:34, height:34, borderRadius:9, background:'var(--bg2)',
                border:'1px solid var(--border)', cursor:'pointer',
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <Bell size={15} color="var(--text3)" />
              </button>
              {mounted && (
                <button onClick={() => setTheme(theme==='dark'?'light':'dark')} style={{
                  width:34, height:34, borderRadius:9, background:'var(--bg2)',
                  border:'1px solid var(--border)', cursor:'pointer',
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  {theme==='dark'
                    ? <Sun  size={15} color="var(--text3)" />
                    : <Moon size={15} color="var(--text3)" />}
                </button>
              )}
              <Link href="/" style={{
                fontSize:12, color:'var(--text3)', textDecoration:'none',
                padding:'6px 12px', borderRadius:8,
                background:'var(--bg2)', border:'1px solid var(--border)',
              }}>← Site</Link>
            </div>
          </header>

          <main style={{ flex:1, padding:'28px', overflowY:'auto' }}>
            {children}
          </main>
        </div>
      </div>
    </>
  )
}

function Spinner({ text }: { text: string }) {
  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center', background:'var(--bg)', gap:16 }}>
      <div style={{ width:36, height:36, border:'3px solid var(--gold)',
        borderTopColor:'transparent', borderRadius:'50%',
        animation:'spin 0.8s linear infinite' }} />
      <p style={{ fontSize:13, color:'var(--text3)' }}>{text}</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

// ----------------------------------------------------------------------------------------------

// 'use client'
// import { useEffect, useState } from 'react'
// import Link from 'next/link'
// import { usePathname, useRouter } from 'next/navigation'
// import { useAuth } from '@/store/auth'
// import { useTheme } from 'next-themes'
// import {
//   LayoutDashboard, Users, Hotel, UtensilsCrossed,
//   Compass, Landmark, Calendar, MapPin, BookOpen,
//   ShoppingBag, Menu, X, Sun, Moon, LogOut, Compass as Logo,
//   ChevronRight, Bell,
// } from 'lucide-react'

// const NAV = [
//   { href:'/admin',              label:'Dashboard',    icon:LayoutDashboard },
//   { href:'/admin/users',        label:'Users',        icon:Users           },
//   { href:'/admin/guides',       label:'Guides',       icon:Compass         },
//   { href:'/admin/bookings',     label:'Bookings',     icon:BookOpen        },
//   { href:'/admin/hotels',       label:'Hotels',       icon:Hotel           },
//   { href:'/admin/restaurants',  label:'Restaurants',  icon:UtensilsCrossed },
//   { href:'/admin/museums',      label:'Museums',      icon:Landmark          },
//   { href:'/admin/events',       label:'Events',       icon:Calendar        },
//   { href:'/admin/attractions',  label:'Attractions',  icon:MapPin          },
//   { href:'/admin/menu',         label:'Menu Catalog', icon:ShoppingBag     },
// ]

// export default function AdminLayout({ children }: { children: React.ReactNode }) {
//   const path = usePathname()
//   const router = useRouter()
//   const { user, ok, logout, fetchMe } = useAuth()
//   const { theme, setTheme } = useTheme()
//   const [mob, setMob] = useState(false)
//   const [mounted, setMounted] = useState(false)

//   useEffect(() => { setMounted(true) }, [])
//   // useEffect(() => {
//   //   if (!ok) { router.push('/auth/login'); return }
//   //   fetchMe()
//   // }, [ok])

//   // useEffect(() => {
//   //   if (user && user.role < 3) router.push('/')
//   // }, [user])

//   const handleLogout = async () => { await logout(); router.push('/') }

//   // if (!user || user.role < 3) return (
//   //   <div style={{ minHeight:'100vh', display:'flex', alignItems:'center',
//   //     justifyContent:'center', background:'var(--bg)' }}>
//   //     <div style={{ textAlign:'center' }}>
//   //       <div style={{ width:40, height:40, border:'3px solid var(--gold)',
//   //         borderTopColor:'transparent', borderRadius:'50%',
//   //         animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }} />
//   //       <p style={{ fontSize:14, color:'var(--text3)' }}>Checking permissions…</p>
//   //       <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
//   //     </div>
//   //   </div>
//   // )

//   const Sidebar = () => (
//     <aside style={{
//       width:230, flexShrink:0, background:'var(--surface)',
//       borderRight:'1px solid var(--border)',
//       display:'flex', flexDirection:'column',
//       height:'100vh', position:'sticky', top:0,
//       overflowY:'auto',
//     }}>
//       {/* Logo */}
//       <div style={{
//         padding:'20px 20px 16px',
//         borderBottom:'1px solid var(--border)',
//         display:'flex', alignItems:'center', gap:10,
//       }}>
//         <div style={{ width:30, height:30, borderRadius:8, background:'var(--gold)',
//           display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
//           <Logo size={14} color="#000" strokeWidth={2.5} />
//         </div>
//         <div>
//           <p style={{ fontFamily:'var(--font-display)', fontSize:15, fontWeight:600,
//             color:'var(--text)', lineHeight:1 }}>GuideConnect</p>
//           <p style={{ fontSize:10, color:'var(--text3)', marginTop:2 }}>Admin Panel</p>
//         </div>
//       </div>

//       {/* Nav */}
//       <nav style={{ flex:1, padding:'12px 10px' }}>
//         {NAV.map(({ href, label, icon:Icon }) => {
//           const active = href === '/admin' ? path === href : path.startsWith(href)
//           return (
//             <Link key={href} href={href} style={{
//               display:'flex', alignItems:'center', gap:10,
//               padding:'9px 12px', borderRadius:10, marginBottom:2,
//               textDecoration:'none', fontSize:13, fontWeight:500,
//               background: active ? 'var(--gold)' : 'transparent',
//               color: active ? '#000' : 'var(--text2)',
//               transition:'all .15s',
//             }}
//               onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--bg2)' }}
//               onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
//             >
//               <Icon size={15} />
//               {label}
//               {active && <ChevronRight size={13} style={{ marginLeft:'auto' }} />}
//             </Link>
//           )
//         })}
//       </nav>

//       {/* User info */}
//       <div style={{
//         padding:'14px 16px', borderTop:'1px solid var(--border)',
//         display:'flex', alignItems:'center', gap:10,
//       }}>
//         <div style={{
//           width:32, height:32, borderRadius:8, background:'var(--gold)',
//           display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
//         }}>
//           <span style={{ fontFamily:'var(--font-display)', fontSize:15,
//             fontWeight:600, color:'#000' }}>
//             {user?.name[0].toUpperCase()}
//           </span>
//         </div>
//         <div style={{ flex:1, minWidth:0 }}>
//           <p style={{ fontSize:12, fontWeight:600, color:'var(--text)',
//             overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
//             {user?.name}
//           </p>
//           <p style={{ fontSize:10, color:'var(--text3)' }}>
//             {user?.role === 4 ? 'Superadmin' : 'Admin'}
//           </p>
//         </div>
//         <button onClick={handleLogout} style={{
//           background:'none', border:'none', cursor:'pointer',
//           color:'var(--text3)', padding:4, borderRadius:6,
//           display:'flex', alignItems:'center', justifyContent:'center',
//         }}
//           title="Sign Out">
//           <LogOut size={14} />
//         </button>
//       </div>
//     </aside>
//   )

//   return (
//     <>
//       <style>{`
//         @keyframes spin { to { transform: rotate(360deg) } }
//         .adm-row:hover { background: var(--bg2) !important; }
//         .adm-btn:hover { opacity: 0.82; }
//         .adm-card { background:var(--surface); border:1px solid var(--border); border-radius:14px; }
//       `}</style>
//       <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
//         {/* Desktop Sidebar */}
//         <div className="hidden md:block">
//           <Sidebar />
//         </div>

//         {/* Mobile sidebar overlay */}
//         {mob && (
//           <>
//             <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:40 }}
//               onClick={() => setMob(false)} />
//             <div style={{ position:'fixed', left:0, top:0, bottom:0, zIndex:50, width:230 }}>
//               <Sidebar />
//             </div>
//           </>
//         )}

//         {/* Main */}
//         <div style={{ flex:1, minWidth:0, display:'flex', flexDirection:'column' }}>
//           {/* Top bar */}
//           <header style={{
//             height:56, background:'var(--surface)', borderBottom:'1px solid var(--border)',
//             display:'flex', alignItems:'center', justifyContent:'space-between',
//             padding:'0 24px', position:'sticky', top:0, zIndex:30,
//           }}>
//             <div style={{ display:'flex', alignItems:'center', gap:12 }}>
//               <button onClick={() => setMob(!mob)} className="md:hidden" style={{
//                 background:'none', border:'none', cursor:'pointer', color:'var(--text)',
//                 display:'flex', alignItems:'center', justifyContent:'center', padding:4,
//               }}>
//                 <Menu size={18} />
//               </button>
//               {/* Breadcrumb */}
//               <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:13 }}>
//                 <Link href="/admin" style={{ color:'var(--text3)', textDecoration:'none' }}>Admin</Link>
//                 {path !== '/admin' && (
//                   <>
//                     <span style={{ color:'var(--text3)' }}>/</span>
//                     <span style={{ color:'var(--text)', fontWeight:500, textTransform:'capitalize' }}>
//                       {path.split('/').pop()}
//                     </span>
//                   </>
//                 )}
//               </div>
//             </div>
//             <div style={{ display:'flex', alignItems:'center', gap:8 }}>
//               <button style={{
//                 width:34, height:34, borderRadius:9, background:'var(--bg2)',
//                 border:'1px solid var(--border)', cursor:'pointer',
//                 display:'flex', alignItems:'center', justifyContent:'center',
//               }}>
//                 <Bell size={15} color="var(--text3)" />
//               </button>
//               {mounted && (
//                 <button onClick={() => setTheme(theme==='dark'?'light':'dark')} style={{
//                   width:34, height:34, borderRadius:9, background:'var(--bg2)',
//                   border:'1px solid var(--border)', cursor:'pointer',
//                   display:'flex', alignItems:'center', justifyContent:'center',
//                 }}>
//                   {theme==='dark'
//                     ? <Sun size={15} color="var(--text3)" />
//                     : <Moon size={15} color="var(--text3)" />
//                   }
//                 </button>
//               )}
//               <Link href="/" style={{
//                 fontSize:12, color:'var(--text3)', textDecoration:'none',
//                 padding:'6px 12px', borderRadius:8, background:'var(--bg2)',
//                 border:'1px solid var(--border)',
//               }}>← Site</Link>
//             </div>
//           </header>

//           {/* Page content */}
//           <main style={{ flex:1, padding:'28px 28px', overflowY:'auto' }}>
//             {children}
//           </main>
//         </div>
//       </div>
//     </>
//   )
// }

// // ---------------------------------------------------------------------------------

// // 'use client'
// // import { useEffect, useState } from 'react'
// // import Link from 'next/link'
// // import { usePathname, useRouter } from 'next/navigation'
// // import { useAuth } from '@/store/auth'
// // import { useTheme } from 'next-themes'
// // import {
// //   LayoutDashboard, Users, Hotel, UtensilsCrossed,
// //   Compass, Museum, Calendar, MapPin, BookOpen,
// //   ShoppingBag, Menu, X, Sun, Moon, LogOut, Compass as Logo,
// //   ChevronRight, Bell,
// // } from 'lucide-react'

// // const NAV = [
// //   { href:'/admin',              label:'Dashboard',    icon:LayoutDashboard },
// //   { href:'/admin/users',        label:'Users',        icon:Users           },
// //   { href:'/admin/guides',       label:'Guides',       icon:Compass         },
// //   { href:'/admin/bookings',     label:'Bookings',     icon:BookOpen        },
// //   { href:'/admin/hotels',       label:'Hotels',       icon:Hotel           },
// //   { href:'/admin/restaurants',  label:'Restaurants',  icon:UtensilsCrossed },
// //   { href:'/admin/museums',      label:'Museums',      icon:Museum          },
// //   { href:'/admin/events',       label:'Events',       icon:Calendar        },
// //   { href:'/admin/attractions',  label:'Attractions',  icon:MapPin          },
// //   { href:'/admin/menu',         label:'Menu Catalog', icon:ShoppingBag     },
// // ]

// // export default function AdminLayout({ children }: { children: React.ReactNode }) {
// //   const path = usePathname()
// //   const router = useRouter()
// //   const { user, ok, logout, fetchMe } = useAuth()
// //   const { theme, setTheme } = useTheme()
// //   const [mob, setMob] = useState(false)
// //   const [mounted, setMounted] = useState(false)

// //   useEffect(() => { setMounted(true) }, [])
// //   useEffect(() => {
// //     if (!ok) { router.push('/auth/login'); return }
// //     fetchMe()
// //   }, [ok])

// //   useEffect(() => {
// //     if (user && user.role < 3) router.push('/')
// //   }, [user])

// //   const handleLogout = async () => { await logout(); router.push('/') }

// //   if (!user || user.role < 3) return (
// //     <div style={{ minHeight:'100vh', display:'flex', alignItems:'center',
// //       justifyContent:'center', background:'var(--bg)' }}>
// //       <div style={{ textAlign:'center' }}>
// //         <div style={{ width:40, height:40, border:'3px solid var(--gold)',
// //           borderTopColor:'transparent', borderRadius:'50%',
// //           animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }} />
// //         <p style={{ fontSize:14, color:'var(--text3)' }}>Checking permissions…</p>
// //         <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
// //       </div>
// //     </div>
// //   )

// //   const Sidebar = () => (
// //     <aside style={{
// //       width:230, flexShrink:0, background:'var(--surface)',
// //       borderRight:'1px solid var(--border)',
// //       display:'flex', flexDirection:'column',
// //       height:'100vh', position:'sticky', top:0,
// //       overflowY:'auto',
// //     }}>
// //       {/* Logo */}
// //       <div style={{
// //         padding:'20px 20px 16px',
// //         borderBottom:'1px solid var(--border)',
// //         display:'flex', alignItems:'center', gap:10,
// //       }}>
// //         <div style={{ width:30, height:30, borderRadius:8, background:'var(--gold)',
// //           display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
// //           <Logo size={14} color="#000" strokeWidth={2.5} />
// //         </div>
// //         <div>
// //           <p style={{ fontFamily:'var(--font-display)', fontSize:15, fontWeight:600,
// //             color:'var(--text)', lineHeight:1 }}>GuideConnect</p>
// //           <p style={{ fontSize:10, color:'var(--text3)', marginTop:2 }}>Admin Panel</p>
// //         </div>
// //       </div>

// //       {/* Nav */}
// //       <nav style={{ flex:1, padding:'12px 10px' }}>
// //         {NAV.map(({ href, label, icon:Icon }) => {
// //           const active = href === '/admin' ? path === href : path.startsWith(href)
// //           return (
// //             <Link key={href} href={href} style={{
// //               display:'flex', alignItems:'center', gap:10,
// //               padding:'9px 12px', borderRadius:10, marginBottom:2,
// //               textDecoration:'none', fontSize:13, fontWeight:500,
// //               background: active ? 'var(--gold)' : 'transparent',
// //               color: active ? '#000' : 'var(--text2)',
// //               transition:'all .15s',
// //             }}
// //               onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--bg2)' }}
// //               onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
// //             >
// //               <Icon size={15} />
// //               {label}
// //               {active && <ChevronRight size={13} style={{ marginLeft:'auto' }} />}
// //             </Link>
// //           )
// //         })}
// //       </nav>

// //       {/* User info */}
// //       <div style={{
// //         padding:'14px 16px', borderTop:'1px solid var(--border)',
// //         display:'flex', alignItems:'center', gap:10,
// //       }}>
// //         <div style={{
// //           width:32, height:32, borderRadius:8, background:'var(--gold)',
// //           display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
// //         }}>
// //           <span style={{ fontFamily:'var(--font-display)', fontSize:15,
// //             fontWeight:600, color:'#000' }}>
// //             {user.name[0].toUpperCase()}
// //           </span>
// //         </div>
// //         <div style={{ flex:1, minWidth:0 }}>
// //           <p style={{ fontSize:12, fontWeight:600, color:'var(--text)',
// //             overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
// //             {user.name}
// //           </p>
// //           <p style={{ fontSize:10, color:'var(--text3)' }}>
// //             {user.role === 4 ? 'Superadmin' : 'Admin'}
// //           </p>
// //         </div>
// //         <button onClick={handleLogout} style={{
// //           background:'none', border:'none', cursor:'pointer',
// //           color:'var(--text3)', padding:4, borderRadius:6,
// //           display:'flex', alignItems:'center', justifyContent:'center',
// //         }}
// //           title="Sign Out">
// //           <LogOut size={14} />
// //         </button>
// //       </div>
// //     </aside>
// //   )

// //   return (
// //     <>
// //       <style>{`
// //         @keyframes spin { to { transform: rotate(360deg) } }
// //         .adm-row:hover { background: var(--bg2) !important; }
// //         .adm-btn:hover { opacity: 0.82; }
// //         .adm-card { background:var(--surface); border:1px solid var(--border); border-radius:14px; }
// //       `}</style>
// //       <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
// //         {/* Desktop Sidebar */}
// //         <div className="hidden md:block">
// //           <Sidebar />
// //         </div>

// //         {/* Mobile sidebar overlay */}
// //         {mob && (
// //           <>
// //             <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:40 }}
// //               onClick={() => setMob(false)} />
// //             <div style={{ position:'fixed', left:0, top:0, bottom:0, zIndex:50, width:230 }}>
// //               <Sidebar />
// //             </div>
// //           </>
// //         )}

// //         {/* Main */}
// //         <div style={{ flex:1, minWidth:0, display:'flex', flexDirection:'column' }}>
// //           {/* Top bar */}
// //           <header style={{
// //             height:56, background:'var(--surface)', borderBottom:'1px solid var(--border)',
// //             display:'flex', alignItems:'center', justifyContent:'space-between',
// //             padding:'0 24px', position:'sticky', top:0, zIndex:30,
// //           }}>
// //             <div style={{ display:'flex', alignItems:'center', gap:12 }}>
// //               <button onClick={() => setMob(!mob)} className="md:hidden" style={{
// //                 background:'none', border:'none', cursor:'pointer', color:'var(--text)',
// //                 display:'flex', alignItems:'center', justifyContent:'center', padding:4,
// //               }}>
// //                 <Menu size={18} />
// //               </button>
// //               {/* Breadcrumb */}
// //               <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:13 }}>
// //                 <Link href="/admin" style={{ color:'var(--text3)', textDecoration:'none' }}>Admin</Link>
// //                 {path !== '/admin' && (
// //                   <>
// //                     <span style={{ color:'var(--text3)' }}>/</span>
// //                     <span style={{ color:'var(--text)', fontWeight:500, textTransform:'capitalize' }}>
// //                       {path.split('/').pop()}
// //                     </span>
// //                   </>
// //                 )}
// //               </div>
// //             </div>
// //             <div style={{ display:'flex', alignItems:'center', gap:8 }}>
// //               <button style={{
// //                 width:34, height:34, borderRadius:9, background:'var(--bg2)',
// //                 border:'1px solid var(--border)', cursor:'pointer',
// //                 display:'flex', alignItems:'center', justifyContent:'center',
// //               }}>
// //                 <Bell size={15} color="var(--text3)" />
// //               </button>
// //               {mounted && (
// //                 <button onClick={() => setTheme(theme==='dark'?'light':'dark')} style={{
// //                   width:34, height:34, borderRadius:9, background:'var(--bg2)',
// //                   border:'1px solid var(--border)', cursor:'pointer',
// //                   display:'flex', alignItems:'center', justifyContent:'center',
// //                 }}>
// //                   {theme==='dark'
// //                     ? <Sun size={15} color="var(--text3)" />
// //                     : <Moon size={15} color="var(--text3)" />
// //                   }
// //                 </button>
// //               )}
// //               <Link href="/" style={{
// //                 fontSize:12, color:'var(--text3)', textDecoration:'none',
// //                 padding:'6px 12px', borderRadius:8, background:'var(--bg2)',
// //                 border:'1px solid var(--border)',
// //               }}>← Site</Link>
// //             </div>
// //           </header>

// //           {/* Page content */}
// //           <main style={{ flex:1, padding:'28px 28px', overflowY:'auto' }}>
// //             {children}
// //           </main>
// //         </div>
// //       </div>
// //     </>
// //   )
// // }
