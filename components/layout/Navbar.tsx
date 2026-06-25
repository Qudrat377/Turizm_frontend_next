'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { useAuth } from '@/store/auth'
import { imgUrl } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Sun, Moon, Menu, X, User, LogOut, ChevronDown, Compass } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import Image from 'next/image'

const NAV = [
  { href: '/guides',      label: 'Guides' },
  { href: '/hotels',      label: 'Hotels' },
  { href: '/restaurants', label: 'Restaurants' },
  { href: '/events',      label: 'Events' },
  { href: '/museums',     label: 'Museums' },
  { href: '/attractions', label: 'Attractions' },
  { href: '/transport',   label: 'Transport' },
]

export function Navbar() {
  const path = usePathname()
  const { theme, setTheme } = useTheme()
  const { user, ok, logout } = useAuth()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [mob, setMob] = useState(false)
  const [drop, setDrop] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  useEffect(() => { setMob(false) }, [path])

  const handleLogout = async () => {
    await logout()
    setDrop(false)
    toast.success('Signed out')
    router.push('/')
  }

  return (
    <>
      <header
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          background: scrolled ? 'var(--bg)' : 'transparent',
          borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        <div className="wrap" style={{ display:'flex', alignItems:'center', height: 64, gap: 0 }}>

          {/* Logo */}
          <Link href="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none', flexShrink:0 }}>
            <div style={{
              width:32, height:32, borderRadius:8,
              background: 'var(--gold)', display:'flex', alignItems:'center', justifyContent:'center'
            }}>
              <Compass size={16} color="#000" strokeWidth={2.5} />
            </div>
            <span style={{
              fontFamily:'var(--font-display)', fontSize:20, fontWeight:600,
              color:'var(--text)', letterSpacing:'-0.01em'
            }}>
              Guide<span style={{ color:'var(--gold)' }}>Connect</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav style={{ display:'flex', alignItems:'center', gap:4, marginLeft:40, flex:1 }}
            className="hidden md:flex">
            {NAV.map(({ href, label }) => {
              const active = path.startsWith(href)
              return (
                <Link key={href} href={href} style={{
                  padding:'6px 14px', borderRadius:8,
                  fontSize:14, fontWeight:500, textDecoration:'none',
                  color: active ? 'var(--gold)' : 'var(--text2)',
                  background: active ? 'rgba(201,162,0,.1)' : 'transparent',
                  transition:'all 0.15s',
                }}
                  onMouseEnter={e => {
                    if (!active) {
                      (e.target as HTMLElement).style.color = 'var(--text)'
                      ;(e.target as HTMLElement).style.background = 'var(--bg2)'
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      (e.target as HTMLElement).style.color = 'var(--text2)'
                      ;(e.target as HTMLElement).style.background = 'transparent'
                    }
                  }}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          {/* Right */}
          <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:'auto' }}>
            {/* Theme */}
            {mounted && (
              <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="btn btn-ghost" style={{ padding:'8px', borderRadius:8 }}
                aria-label="theme">
                {theme === 'dark'
                  ? <Sun size={16} color="var(--text2)" />
                  : <Moon size={16} color="var(--text2)" />
                }
              </button>
            )}

            {ok && user ? (
              <div style={{ position:'relative' }}>
                <button onClick={() => setDrop(!drop)} style={{
                  display:'flex', alignItems:'center', gap:8,
                  background:'var(--bg2)', border:'1px solid var(--border)',
                  borderRadius:10, padding:'5px 12px 5px 5px',
                  cursor:'pointer', transition:'all 0.15s',
                }}>
                  <div style={{
                    width:30, height:30, borderRadius:7,
                    background:'var(--gold)', overflow:'hidden',
                    display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                  }}>
                    {user.avatar
                      ? <Image src={imgUrl('avatars', user.avatar)!} alt={user.name}
                          width={30} height={30} style={{ objectFit:'cover' }} />
                      : <span style={{ fontFamily:'var(--font-display)', fontSize:15,
                          fontWeight:600, color:'#000' }}>
                          {user.name[0].toUpperCase()}
                        </span>
                    }
                  </div>
                  <span style={{ fontSize:13, fontWeight:500, color:'var(--text)',
                    maxWidth:90, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown size={13} color="var(--text3)"
                    style={{ transform: drop ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }} />
                </button>

                {drop && (
                  <div style={{
                    position:'absolute', right:0, top:'calc(100% + 8px)',
                    width:200, background:'var(--surface)',
                    border:'1px solid var(--border)', borderRadius:14,
                    boxShadow:'var(--shadow-lg)', overflow:'hidden', zIndex:99,
                  }} className="anim-fade-in">
                    <div style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)' }}>
                      <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{user.name}</p>
                      <p style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>{user.email}</p>
                    </div>
                    <Link href="/profile" onClick={() => setDrop(false)}
                      style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px',
                        fontSize:13, color:'var(--text2)', textDecoration:'none', transition:'all 0.12s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg2)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <User size={14} /> My Profile
                    </Link>
                    <button onClick={handleLogout}
                      style={{ width:'100%', display:'flex', alignItems:'center', gap:10,
                        padding:'10px 14px', fontSize:13, color:'var(--red)', cursor:'pointer',
                        background:'transparent', border:'none', textAlign:'left', transition:'all 0.12s',
                        borderTop:'1px solid var(--border)' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(192,57,43,.07)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/auth/login"
                  className="btn btn-ghost hidden sm:inline-flex"
                  style={{ fontSize:14, padding:'8px 16px' }}>Sign In</Link>
                <Link href="/auth/register"
                  className="btn btn-gold"
                  style={{ fontSize:14, padding:'9px 18px' }}>Get Started</Link>
              </>
            )}

            {/* Mobile toggle */}
            <button onClick={() => setMob(!mob)}
              className="btn btn-ghost md:hidden"
              style={{ padding:'8px', borderRadius:8 }}>
              {mob ? <X size={18} color="var(--text)" /> : <Menu size={18} color="var(--text)" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mob && (
          <div style={{
            background:'var(--bg)', borderTop:'1px solid var(--border)',
            padding:'12px 24px 20px',
          }} className="md:hidden anim-fade-in">
            {NAV.map(({ href, label }) => (
              <Link key={href} href={href} style={{
                display:'block', padding:'10px 12px', borderRadius:10,
                fontSize:15, fontWeight:500, textDecoration:'none',
                color: path.startsWith(href) ? 'var(--gold)' : 'var(--text2)',
                background: path.startsWith(href) ? 'rgba(201,162,0,.1)' : 'transparent',
                marginBottom:4,
              }}>
                {label}
              </Link>
            ))}
            {!ok && (
              <div style={{ display:'flex', gap:10, marginTop:16, paddingTop:16, borderTop:'1px solid var(--border)' }}>
                <Link href="/auth/login" className="btn btn-outline" style={{ flex:1, fontSize:14 }}>Sign In</Link>
                <Link href="/auth/register" className="btn btn-gold" style={{ flex:1, fontSize:14 }}>Get Started</Link>
              </div>
            )}
          </div>
        )}
      </header>

      {drop && <div style={{ position:'fixed', inset:0, zIndex:40 }} onClick={() => setDrop(false)} />}
    </>
  )
}

// ----------------------------------------------------------------------------------------------------------------------------------

// 'use client'
// import Link from 'next/link'
// import { usePathname, useRouter } from 'next/navigation'
// import { useTheme } from 'next-themes'
// import { useAuth } from '@/store/auth'
// import { imgUrl } from '@/lib/api'
// import { cn } from '@/lib/utils'
// import { Sun, Moon, Menu, X, User, LogOut, ChevronDown, Compass } from 'lucide-react'
// import { useEffect, useState } from 'react'
// import toast from 'react-hot-toast'
// import Image from 'next/image'

// const NAV = [
//   { href: '/guides',      label: 'Guides' },
//   { href: '/hotels',      label: 'Hotels' },
//   { href: '/restaurants', label: 'Restaurants' },
//   { href: '/events',      label: 'Events' },
//   { href: '/transport',   label: 'Transport' },
// ]

// export function Navbar() {
//   const path = usePathname()
//   const { theme, setTheme } = useTheme()
//   const { user, ok, logout } = useAuth()
//   const router = useRouter()
//   const [scrolled, setScrolled] = useState(false)
//   const [mob, setMob] = useState(false)
//   const [drop, setDrop] = useState(false)
//   const [mounted, setMounted] = useState(false)

//   useEffect(() => { setMounted(true) }, [])
//   useEffect(() => {
//     const fn = () => setScrolled(window.scrollY > 10)
//     window.addEventListener('scroll', fn, { passive: true })
//     return () => window.removeEventListener('scroll', fn)
//   }, [])
//   useEffect(() => { setMob(false) }, [path])

//   const handleLogout = async () => {
//     await logout()
//     setDrop(false)
//     toast.success('Signed out')
//     router.push('/')
//   }

//   return (
//     <>
//       <header
//         style={{
//           position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
//           background: scrolled ? 'var(--bg)' : 'transparent',
//           borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
//           backdropFilter: scrolled ? 'blur(20px)' : 'none',
//           transition: 'all 0.3s ease',
//         }}
//       >
//         <div className="wrap" style={{ display:'flex', alignItems:'center', height: 64, gap: 0 }}>

//           {/* Logo */}
//           <Link href="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none', flexShrink:0 }}>
//             <div style={{
//               width:32, height:32, borderRadius:8,
//               background: 'var(--gold)', display:'flex', alignItems:'center', justifyContent:'center'
//             }}>
//               <Compass size={16} color="#000" strokeWidth={2.5} />
//             </div>
//             <span style={{
//               fontFamily:'var(--font-display)', fontSize:20, fontWeight:600,
//               color:'var(--text)', letterSpacing:'-0.01em'
//             }}>
//               Guide<span style={{ color:'var(--gold)' }}>Connect</span>
//             </span>
//           </Link>

//           {/* Desktop nav */}
//           <nav style={{ display:'flex', alignItems:'center', gap:4, marginLeft:40, flex:1 }}
//             className="hidden md:flex">
//             {NAV.map(({ href, label }) => {
//               const active = path.startsWith(href)
//               return (
//                 <Link key={href} href={href} style={{
//                   padding:'6px 14px', borderRadius:8,
//                   fontSize:14, fontWeight:500, textDecoration:'none',
//                   color: active ? 'var(--gold)' : 'var(--text2)',
//                   background: active ? 'rgba(201,162,0,.1)' : 'transparent',
//                   transition:'all 0.15s',
//                 }}
//                   onMouseEnter={e => {
//                     if (!active) {
//                       (e.target as HTMLElement).style.color = 'var(--text)'
//                       ;(e.target as HTMLElement).style.background = 'var(--bg2)'
//                     }
//                   }}
//                   onMouseLeave={e => {
//                     if (!active) {
//                       (e.target as HTMLElement).style.color = 'var(--text2)'
//                       ;(e.target as HTMLElement).style.background = 'transparent'
//                     }
//                   }}
//                 >
//                   {label}
//                 </Link>
//               )
//             })}
//           </nav>

//           {/* Right */}
//           <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:'auto' }}>
//             {/* Theme */}
//             {mounted && (
//               <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
//                 className="btn btn-ghost" style={{ padding:'8px', borderRadius:8 }}
//                 aria-label="theme">
//                 {theme === 'dark'
//                   ? <Sun size={16} color="var(--text2)" />
//                   : <Moon size={16} color="var(--text2)" />
//                 }
//               </button>
//             )}

//             {ok && user ? (
//               <div style={{ position:'relative' }}>
//                 <button onClick={() => setDrop(!drop)} style={{
//                   display:'flex', alignItems:'center', gap:8,
//                   background:'var(--bg2)', border:'1px solid var(--border)',
//                   borderRadius:10, padding:'5px 12px 5px 5px',
//                   cursor:'pointer', transition:'all 0.15s',
//                 }}>
//                   <div style={{
//                     width:30, height:30, borderRadius:7,
//                     background:'var(--gold)', overflow:'hidden',
//                     display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
//                   }}>
//                     {user.avatar
//                       ? <Image src={imgUrl('avatars', user.avatar)!} alt={user.name}
//                           width={30} height={30} style={{ objectFit:'cover' }} />
//                       : <span style={{ fontFamily:'var(--font-display)', fontSize:15,
//                           fontWeight:600, color:'#000' }}>
//                           {user.name[0].toUpperCase()}
//                         </span>
//                     }
//                   </div>
//                   <span style={{ fontSize:13, fontWeight:500, color:'var(--text)',
//                     maxWidth:90, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
//                     {user.name.split(' ')[0]}
//                   </span>
//                   <ChevronDown size={13} color="var(--text3)"
//                     style={{ transform: drop ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }} />
//                 </button>

//                 {drop && (
//                   <div style={{
//                     position:'absolute', right:0, top:'calc(100% + 8px)',
//                     width:200, background:'var(--surface)',
//                     border:'1px solid var(--border)', borderRadius:14,
//                     boxShadow:'var(--shadow-lg)', overflow:'hidden', zIndex:99,
//                   }} className="anim-fade-in">
//                     <div style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)' }}>
//                       <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{user.name}</p>
//                       <p style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>{user.email}</p>
//                     </div>
//                     <Link href="/profile" onClick={() => setDrop(false)}
//                       style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px',
//                         fontSize:13, color:'var(--text2)', textDecoration:'none', transition:'all 0.12s' }}
//                       onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg2)')}
//                       onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
//                       <User size={14} /> My Profile
//                     </Link>
//                     <button onClick={handleLogout}
//                       style={{ width:'100%', display:'flex', alignItems:'center', gap:10,
//                         padding:'10px 14px', fontSize:13, color:'var(--red)', cursor:'pointer',
//                         background:'transparent', border:'none', textAlign:'left', transition:'all 0.12s',
//                         borderTop:'1px solid var(--border)' }}
//                       onMouseEnter={e => (e.currentTarget.style.background = 'rgba(192,57,43,.07)')}
//                       onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
//                       <LogOut size={14} /> Sign Out
//                     </button>
//                   </div>
//                 )}
//               </div>
//             ) : (
//               <>
//                 <Link href="/auth/login"
//                   className="btn btn-ghost hidden sm:inline-flex"
//                   style={{ fontSize:14, padding:'8px 16px' }}>Sign In</Link>
//                 <Link href="/auth/register"
//                   className="btn btn-gold"
//                   style={{ fontSize:14, padding:'9px 18px' }}>Get Started</Link>
//               </>
//             )}

//             {/* Mobile toggle */}
//             <button onClick={() => setMob(!mob)}
//               className="btn btn-ghost md:hidden"
//               style={{ padding:'8px', borderRadius:8 }}>
//               {mob ? <X size={18} color="var(--text)" /> : <Menu size={18} color="var(--text)" />}
//             </button>
//           </div>
//         </div>

//         {/* Mobile menu */}
//         {mob && (
//           <div style={{
//             background:'var(--bg)', borderTop:'1px solid var(--border)',
//             padding:'12px 24px 20px',
//           }} className="md:hidden anim-fade-in">
//             {NAV.map(({ href, label }) => (
//               <Link key={href} href={href} style={{
//                 display:'block', padding:'10px 12px', borderRadius:10,
//                 fontSize:15, fontWeight:500, textDecoration:'none',
//                 color: path.startsWith(href) ? 'var(--gold)' : 'var(--text2)',
//                 background: path.startsWith(href) ? 'rgba(201,162,0,.1)' : 'transparent',
//                 marginBottom:4,
//               }}>
//                 {label}
//               </Link>
//             ))}
//             {!ok && (
//               <div style={{ display:'flex', gap:10, marginTop:16, paddingTop:16, borderTop:'1px solid var(--border)' }}>
//                 <Link href="/auth/login" className="btn btn-outline" style={{ flex:1, fontSize:14 }}>Sign In</Link>
//                 <Link href="/auth/register" className="btn btn-gold" style={{ flex:1, fontSize:14 }}>Get Started</Link>
//               </div>
//             )}
//           </div>
//         )}
//       </header>

//       {drop && <div style={{ position:'fixed', inset:0, zIndex:40 }} onClick={() => setDrop(false)} />}
//     </>
//   )
// }
