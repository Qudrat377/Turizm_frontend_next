'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/store/auth'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Mail, Lock, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const { login, loading } = useAuth()
  const router = useRouter()
  const [email, setEmail]   = useState('')
  const [pwd, setPwd]       = useState('')
  const [show, setShow]     = useState(false)
  const [err, setErr]       = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    try {
      await login(email, pwd)
      toast.success('Welcome back!')
      router.push('/')
    } catch (ex: any) {
      setErr(ex?.response?.data?.detail || 'Invalid credentials')
    }
  }

  return (
    <div>
      <h1 style={{ fontFamily:'var(--font-display)', fontSize:34, fontWeight:600,
        color:'var(--text)', marginBottom:6 }}>Welcome back</h1>
      <p style={{ fontSize:14, color:'var(--text3)', marginBottom:32 }}>
        Sign in to your GuideConnect account
      </p>

      <form onSubmit={submit}>
        {/* Email */}
        <div style={{ marginBottom:16 }}>
          <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
            display:'block', marginBottom:6 }}>Email</label>
          <div style={{ position:'relative' }}>
            <Mail size={15} color="var(--text3)"
              style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }} />
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              required placeholder="you@example.com"
              className="inp" style={{ paddingLeft:38, fontSize:14 }}
            />
          </div>
        </div>

        {/* Password */}
        <div style={{ marginBottom:8 }}>
          <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
            display:'block', marginBottom:6 }}>Password</label>
          <div style={{ position:'relative' }}>
            <Lock size={15} color="var(--text3)"
              style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }} />
            <input
              type={show ? 'text' : 'password'} value={pwd}
              onChange={e => setPwd(e.target.value)}
              required placeholder="••••••••"
              className="inp" style={{ paddingLeft:38, paddingRight:40, fontSize:14 }}
            />
            <button type="button" onClick={() => setShow(!show)} style={{
              position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
              background:'none', border:'none', cursor:'pointer', color:'var(--text3)',
            }}>
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <div style={{ textAlign:'right', marginBottom:24 }}>
          <Link href="/auth/forgot-password"
            style={{ fontSize:13, color:'var(--gold)', textDecoration:'none' }}>
            Forgot password?
          </Link>
        </div>

        {err && (
          <div style={{
            background:'rgba(192,57,43,.1)', border:'1px solid rgba(192,57,43,.25)',
            borderRadius:10, padding:'10px 14px', marginBottom:16,
            fontSize:13, color:'var(--red)',
          }}>
            {err}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn btn-gold"
          style={{ width:'100%', padding:'13px', fontSize:15,
            opacity:loading?0.7:1, borderRadius:12 }}>
          {loading ? <Loader2 size={16} style={{ animation:'spin 1s linear infinite' }} /> : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign:'center', fontSize:13, color:'var(--text3)', marginTop:24 }}>
        Don't have an account?{' '}
        <Link href="/auth/register"
          style={{ color:'var(--gold)', fontWeight:600, textDecoration:'none' }}>
          Sign up
        </Link>
      </p>
    </div>
  )
}
