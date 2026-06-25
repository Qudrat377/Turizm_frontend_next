// This is app/auth/layout.tsx
import { Compass } from 'lucide-react'
import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight:'100vh', display:'grid', gridTemplateColumns:'1fr 1fr' }}
      className="grid grid-cols-1 lg:grid-cols-2">
      {/* Left decorative panel */}
      <div className="hidden lg:flex" style={{
        background:'linear-gradient(145deg, #0E2218 0%, #1a3a2e 50%, #2C4A3E 100%)',
        flexDirection:'column', justifyContent:'space-between', padding:'48px 56px',
        position:'relative', overflow:'hidden',
      }}>
        {/* Grid overlay */}
        <div style={{
          position:'absolute', inset:0, opacity:.06,
          backgroundImage:'linear-gradient(var(--gold) 1px, transparent 1px), linear-gradient(90deg, var(--gold) 1px, transparent 1px)',
          backgroundSize:'40px 40px',
        }} />
        <Link href="/" style={{
          display:'flex', alignItems:'center', gap:10,
          textDecoration:'none', position:'relative',
        }}>
          <div style={{ width:34, height:34, borderRadius:9, background:'var(--gold)',
            display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Compass size={17} color="#000" strokeWidth={2.5} />
          </div>
          <span style={{ fontFamily:'var(--font-display)', fontSize:20,
            fontWeight:600, color:'#fff' }}>GuideConnect</span>
        </Link>

        <div style={{ position:'relative' }}>
          <p style={{ fontSize:13, color:'rgba(255,255,255,.45)',
            textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:16 }}>
            — Trusted by 25,000+ travelers
          </p>
          <blockquote style={{
            fontFamily:'var(--font-display)', fontSize:'clamp(24px,3vw,36px)',
            color:'#fff', lineHeight:1.3, marginBottom:24, fontStyle:'italic',
          }}>
            "Travel is the only thing you buy that makes you richer."
          </blockquote>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            {['Verified Guides','Trusted Hotels','Local Experiences'].map(t => (
              <span key={t} style={{
                padding:'5px 14px', borderRadius:99,
                background:'rgba(245,200,66,.15)', color:'var(--gold-light)',
                border:'1px solid rgba(245,200,66,.25)', fontSize:12, fontWeight:500,
              }}>{t}</span>
            ))}
          </div>
        </div>

        <p style={{ fontSize:12, color:'rgba(255,255,255,.3)', position:'relative' }}>
          © {new Date().getFullYear()} GuideConnect
        </p>
      </div>

      {/* Right: form */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:'32px 24px', background:'var(--bg)',
      }}>
        <div style={{ width:'100%', maxWidth:400 }}>
          <Link href="/" className="lg:hidden" style={{
            display:'flex', alignItems:'center', gap:8,
            textDecoration:'none', marginBottom:32,
          }}>
            <div style={{ width:28, height:28, borderRadius:7, background:'var(--gold)',
              display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Compass size={13} color="#000" strokeWidth={2.5} />
            </div>
            <span style={{ fontFamily:'var(--font-display)', fontSize:16, fontWeight:600 }}>
              GuideConnect
            </span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  )
}
