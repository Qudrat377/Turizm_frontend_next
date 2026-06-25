'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { auth } from '@/lib/services'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Mail, Lock, User, Loader2, CheckCircle2 } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep]   = useState<'form'|'verify'>('form')
  const [email, setEmail] = useState('')
  const [name, setName]   = useState('')
  const [pwd, setPwd]     = useState('')
  const [show, setShow]   = useState(false)
  const [otp, setOtp]     = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr]     = useState('')

  const register = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      await auth.signUp({ name, email, password: pwd })
      setStep('verify')
      toast.success('Check your email for the code!')
    } catch (ex: any) {
      setErr(ex?.response?.data?.detail || 'Registration failed')
    } finally { setLoading(false) }
  }

  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      await auth.verify({ email, otp_code: otp })
      toast.success('Email verified! Sign in now.')
      router.push('/auth/login')
    } catch (ex: any) {
      setErr(ex?.response?.data?.detail || 'Invalid code')
    } finally { setLoading(false) }
  }

  if (step === 'verify') return (
    <div>
      <div style={{
        width:52, height:52, borderRadius:14, background:'rgba(201,162,0,.12)',
        display:'flex', alignItems:'center', justifyContent:'center', marginBottom:20,
      }}>
        <CheckCircle2 size={24} color="var(--gold)" />
      </div>
      <h1 style={{ fontFamily:'var(--font-display)', fontSize:30, fontWeight:600,
        color:'var(--text)', marginBottom:6 }}>Check your email</h1>
      <p style={{ fontSize:14, color:'var(--text3)', marginBottom:28 }}>
        We sent a 6-digit code to <strong style={{ color:'var(--text)' }}>{email}</strong>
      </p>

      <form onSubmit={verify}>
        <div style={{ marginBottom:20 }}>
          <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
            display:'block', marginBottom:6 }}>Verification Code</label>
          <input
            value={otp} onChange={e => setOtp(e.target.value.replace(/\D/,''))}
            maxLength={6} required placeholder="123456"
            className="inp" style={{
              textAlign:'center', fontSize:28, letterSpacing:'0.3em',
              fontFamily:'var(--font-mono)', padding:'14px',
            }}
          />
        </div>

        {err && (
          <div style={{
            background:'rgba(192,57,43,.1)', border:'1px solid rgba(192,57,43,.25)',
            borderRadius:10, padding:'10px 14px', marginBottom:16,
            fontSize:13, color:'var(--red)',
          }}>{err}</div>
        )}

        <button type="submit" disabled={loading || otp.length < 6}
          className="btn btn-gold"
          style={{ width:'100%', padding:'13px', fontSize:15,
            opacity:(loading || otp.length < 6) ? 0.65 : 1, borderRadius:12 }}>
          {loading ? <Loader2 size={16} style={{ animation:'spin 1s linear infinite' }} /> : 'Verify Email'}
        </button>
      </form>

      <button onClick={() => setStep('form')}
        style={{ marginTop:16, width:'100%', textAlign:'center', fontSize:13,
          color:'var(--text3)', background:'none', border:'none', cursor:'pointer',
          fontFamily:'var(--font-body)' }}>
        ← Back to registration
      </button>
    </div>
  )

  return (
    <div>
      <h1 style={{ fontFamily:'var(--font-display)', fontSize:34, fontWeight:600,
        color:'var(--text)', marginBottom:6 }}>Create account</h1>
      <p style={{ fontSize:14, color:'var(--text3)', marginBottom:28 }}>
        Join GuideConnect and start exploring the world
      </p>

      <form onSubmit={register}>
        {/* Name */}
        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
            display:'block', marginBottom:6 }}>Full Name</label>
          <div style={{ position:'relative' }}>
            <User size={15} color="var(--text3)"
              style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }} />
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              required placeholder="John Doe"
              className="inp" style={{ paddingLeft:38, fontSize:14 }} />
          </div>
        </div>

        {/* Email */}
        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
            display:'block', marginBottom:6 }}>Email</label>
          <div style={{ position:'relative' }}>
            <Mail size={15} color="var(--text3)"
              style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }} />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              required placeholder="you@example.com"
              className="inp" style={{ paddingLeft:38, fontSize:14 }} />
          </div>
        </div>

        {/* Password */}
        <div style={{ marginBottom:24 }}>
          <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
            display:'block', marginBottom:6 }}>Password</label>
          <div style={{ position:'relative' }}>
            <Lock size={15} color="var(--text3)"
              style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }} />
            <input type={show?'text':'password'} value={pwd}
              onChange={e => setPwd(e.target.value)}
              required minLength={6} placeholder="Min 6 characters"
              className="inp" style={{ paddingLeft:38, paddingRight:40, fontSize:14 }} />
            <button type="button" onClick={() => setShow(!show)} style={{
              position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
              background:'none', border:'none', cursor:'pointer', color:'var(--text3)',
            }}>
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {pwd && pwd.length < 6 && (
            <p style={{ fontSize:12, color:'var(--red)', marginTop:4 }}>
              At least 6 characters required
            </p>
          )}
        </div>

        {err && (
          <div style={{
            background:'rgba(192,57,43,.1)', border:'1px solid rgba(192,57,43,.25)',
            borderRadius:10, padding:'10px 14px', marginBottom:16,
            fontSize:13, color:'var(--red)',
          }}>{err}</div>
        )}

        <button type="submit" disabled={loading} className="btn btn-gold"
          style={{ width:'100%', padding:'13px', fontSize:15,
            opacity:loading?0.7:1, borderRadius:12 }}>
          {loading ? <Loader2 size={16} style={{ animation:'spin 1s linear infinite' }} /> : 'Create Account'}
        </button>
      </form>

      <p style={{ textAlign:'center', fontSize:13, color:'var(--text3)', marginTop:24 }}>
        Already have an account?{' '}
        <Link href="/auth/login"
          style={{ color:'var(--gold)', fontWeight:600, textDecoration:'none' }}>
          Sign in
        </Link>
      </p>
    </div>
  )
}
