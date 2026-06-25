'use client'
import Link from 'next/link'
import { Compass } from 'lucide-react'

const cols = [
  { title:'Discover', links:[
    {l:'Local Guides',href:'/guides'},{l:'Hotels',href:'/hotels'},
    {l:'Restaurants',href:'/restaurants'},{l:'Events',href:'/events'},
  ]},
  { title:'Support', links:[
    {l:'Help Center',href:'#'},{l:'Transport Info',href:'/transport'},
    {l:'Safety Guidelines',href:'#'},{l:'Terms of Service',href:'#'},
  ]},
  { title:'Partner with Us', links:[
    {l:'Become a Guide',href:'/auth/register'},{l:'List your Property',href:'/auth/register'},
    {l:'Advertise Events',href:'/auth/register'},{l:'Business Support',href:'#'},
  ]},
]

export function Footer() {
  return (
    <>
      <style>{`
        .ft-link:hover { color: var(--gold) !important; }
        .ft-social:hover { background: var(--gold) !important; color: #000 !important; border-color: var(--gold) !important; }
        .ft-bot:hover { color: var(--text) !important; }
      `}</style>
      <footer style={{ background:'var(--bg2)', borderTop:'1px solid var(--border)', marginTop:80 }}>
        <div className="wrap" style={{ padding:'60px 24px 36px' }}>
          <div style={{
            display:'grid',
            gridTemplateColumns:'1.2fr 1fr 1fr 1fr',
            gap:36,
          }}>
            <div>
              <Link href="/" style={{ display:'flex', alignItems:'center', gap:10,
                textDecoration:'none', marginBottom:16 }}>
                <div style={{ width:30, height:30, borderRadius:8, background:'var(--gold)',
                  display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Compass size={14} color="#000" strokeWidth={2.5} />
                </div>
                <span style={{ fontFamily:'var(--font-display)', fontSize:17, fontWeight:600,
                  color:'var(--text)' }}>Guide<span style={{ color:'var(--gold)' }}>Connect</span></span>
              </Link>
              <p style={{ fontSize:13, color:'var(--text3)', lineHeight:1.75,
                maxWidth:210, marginBottom:20 }}>
                Making your travel planning seamless and memorable.
              </p>
              <div style={{ display:'flex', gap:8 }}>
                {['f','𝕏','in','▶'].map((s,i) => (
                  <a key={i} href="#" className="ft-social" style={{
                    width:32, height:32, borderRadius:8, background:'var(--surface)',
                    border:'1px solid var(--border)', display:'flex', alignItems:'center',
                    justifyContent:'center', fontSize:12, color:'var(--text3)',
                    textDecoration:'none', transition:'all 0.18s',
                  }}>{s}</a>
                ))}
              </div>
            </div>
            {cols.map(({ title, links }) => (
              <div key={title}>
                <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.08em',
                  textTransform:'uppercase', color:'var(--text3)', marginBottom:16 }}>{title}</p>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10 }}>
                  {links.map(({ l, href }) => (
                    <li key={l}>
                      <Link href={href} className="ft-link" style={{
                        fontSize:13, color:'var(--text2)', textDecoration:'none',
                        transition:'color 0.15s' }}>{l}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ marginTop:44, paddingTop:22, borderTop:'1px solid var(--border)',
            display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
            <p style={{ fontSize:12, color:'var(--text3)' }}>
              © {new Date().getFullYear()} GuideConnect. All rights reserved.
            </p>
            <div style={{ display:'flex', gap:20 }}>
              {['Privacy Policy','Cookies','Sitemap'].map(t => (
                <a key={t} href="#" className="ft-bot" style={{
                  fontSize:12, color:'var(--text3)', textDecoration:'none',
                  transition:'color 0.15s' }}>{t}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}

// 'use client'
// import Link from 'next/link'
// import { Compass } from 'lucide-react'

// const cols = [
//   { title:'Discover', links:[
//     {l:'Local Guides',href:'/guides'},{l:'Hotels',href:'/hotels'},
//     {l:'Restaurants',href:'/restaurants'},{l:'Events',href:'/events'},
//   ]},
//   { title:'Support', links:[
//     {l:'Help Center',href:'#'},{l:'Transport Info',href:'/transport'},
//     {l:'Safety Guidelines',href:'#'},{l:'Terms of Service',href:'#'},
//   ]},
//   { title:'Partner with Us', links:[
//     {l:'Become a Guide',href:'/auth/register'},{l:'List your Property',href:'/auth/register'},
//     {l:'Advertise Events',href:'/auth/register'},{l:'Business Support',href:'#'},
//   ]},
// ]

// export function Footer() {
//   return (
//     <>
//       <style>{`
//         .ft-link:hover { color: var(--gold) !important; }
//         .ft-social:hover { background: var(--gold) !important; color: #000 !important; border-color: var(--gold) !important; }
//         .ft-bot:hover { color: var(--text) !important; }
//       `}</style>
//       <footer style={{ background:'var(--bg2)', borderTop:'1px solid var(--border)', marginTop:80 }}>
//         <div className="wrap" style={{ padding:'60px 24px 36px' }}>
//           <div style={{
//             display:'grid',
//             gridTemplateColumns:'1.2fr 1fr 1fr 1fr',
//             gap:36,
//           }}>
//             <div>
//               <Link href="/" style={{ display:'flex', alignItems:'center', gap:10,
//                 textDecoration:'none', marginBottom:16 }}>
//                 <div style={{ width:30, height:30, borderRadius:8, background:'var(--gold)',
//                   display:'flex', alignItems:'center', justifyContent:'center' }}>
//                   <Compass size={14} color="#000" strokeWidth={2.5} />
//                 </div>
//                 <span style={{ fontFamily:'var(--font-display)', fontSize:17, fontWeight:600,
//                   color:'var(--text)' }}>Guide<span style={{ color:'var(--gold)' }}>Connect</span></span>
//               </Link>
//               <p style={{ fontSize:13, color:'var(--text3)', lineHeight:1.75,
//                 maxWidth:210, marginBottom:20 }}>
//                 Making your travel planning seamless and memorable.
//               </p>
//               <div style={{ display:'flex', gap:8 }}>
//                 {['f','𝕏','in','▶'].map((s,i) => (
//                   <a key={i} href="#" className="ft-social" style={{
//                     width:32, height:32, borderRadius:8, background:'var(--surface)',
//                     border:'1px solid var(--border)', display:'flex', alignItems:'center',
//                     justifyContent:'center', fontSize:12, color:'var(--text3)',
//                     textDecoration:'none', transition:'all 0.18s',
//                   }}>{s}</a>
//                 ))}
//               </div>
//             </div>
//             {cols.map(({ title, links }) => (
//               <div key={title}>
//                 <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.08em',
//                   textTransform:'uppercase', color:'var(--text3)', marginBottom:16 }}>{title}</p>
//                 <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10 }}>
//                   {links.map(({ l, href }) => (
//                     <li key={l}>
//                       <Link href={href} className="ft-link" style={{
//                         fontSize:13, color:'var(--text2)', textDecoration:'none',
//                         transition:'color 0.15s' }}>{l}</Link>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             ))}
//           </div>
//           <div style={{ marginTop:44, paddingTop:22, borderTop:'1px solid var(--border)',
//             display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
//             <p style={{ fontSize:12, color:'var(--text3)' }}>
//               © {new Date().getFullYear()} GuideConnect. All rights reserved.
//             </p>
//             <div style={{ display:'flex', gap:20 }}>
//               {['Privacy Policy','Cookies','Sitemap'].map(t => (
//                 <a key={t} href="#" className="ft-bot" style={{
//                   fontSize:12, color:'var(--text3)', textDecoration:'none',
//                   transition:'color 0.15s' }}>{t}</a>
//               ))}
//             </div>
//           </div>
//         </div>
//       </footer>
//     </>
//   )
// }
