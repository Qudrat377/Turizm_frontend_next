'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { auth } from '@/lib/services'
import toast from 'react-hot-toast'
import { Mail, KeyRound, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function ForgotPage() {
  const router = useRouter()
  const [step, setStep]   = useState<'email'|'reset'>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp]     = useState('')
  const [pwd, setPwd]     = useState('')
  const [show, setShow]   = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr]     = useState('')

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      await auth.forgot({ email })
      setStep('reset')
      toast.success('OTP sent to your email')
    } catch (ex: any) {
      setErr(ex?.response?.data?.detail || 'Error sending OTP')
    } finally { setLoading(false) }
  }

  const resetPwd = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      await auth.reset({ email, otp_code: otp, new_password: pwd })
      toast.success('Password reset! Sign in now.')
      router.push('/auth/login')
    } catch (ex: any) {
      setErr(ex?.response?.data?.detail || 'Reset failed')
    } finally { setLoading(false) }
  }

  return (
    <div>
      <div style={{
        width:52, height:52, borderRadius:14, background:'rgba(201,162,0,.12)',
        display:'flex', alignItems:'center', justifyContent:'center', marginBottom:20,
      }}>
        <KeyRound size={24} color="var(--gold)" />
      </div>
      <h1 style={{ fontFamily:'var(--font-display)', fontSize:32, fontWeight:600,
        color:'var(--text)', marginBottom:6 }}>Reset password</h1>
      <p style={{ fontSize:14, color:'var(--text3)', marginBottom:28 }}>
        {step === 'email'
          ? "Enter your email and we'll send a reset code."
          : `Enter the code sent to ${email} and your new password.`}
      </p>

      {step === 'email' ? (
        <form onSubmit={sendOtp}>
          <div style={{ marginBottom:20 }}>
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
          {err && (
            <div style={{ background:'rgba(192,57,43,.1)', border:'1px solid rgba(192,57,43,.25)',
              borderRadius:10, padding:'10px 14px', marginBottom:14,
              fontSize:13, color:'var(--red)' }}>{err}</div>
          )}
          <button type="submit" disabled={loading} className="btn btn-gold"
            style={{ width:'100%', padding:'13px', fontSize:15,
              opacity:loading?0.7:1, borderRadius:12 }}>
            {loading ? <Loader2 size={16} style={{ animation:'spin 1s linear infinite' }} /> : 'Send Reset Code'}
          </button>
        </form>
      ) : (
        <form onSubmit={resetPwd}>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
              display:'block', marginBottom:6 }}>Verification Code</label>
            <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/,''))}
              maxLength={6} required placeholder="123456"
              className="inp" style={{
                textAlign:'center', fontSize:26, letterSpacing:'0.3em',
                fontFamily:'var(--font-mono)', padding:'14px',
              }} />
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ fontSize:13, fontWeight:500, color:'var(--text2)',
              display:'block', marginBottom:6 }}>New Password</label>
            <div style={{ position:'relative' }}>
              <input type={show?'text':'password'} value={pwd}
                onChange={e => setPwd(e.target.value)}
                required minLength={6} placeholder="Min 6 characters"
                className="inp" style={{ paddingRight:40, fontSize:14 }} />
              <button type="button" onClick={() => setShow(!show)} style={{
                position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                background:'none', border:'none', cursor:'pointer', color:'var(--text3)',
              }}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          {err && (
            <div style={{ background:'rgba(192,57,43,.1)', border:'1px solid rgba(192,57,43,.25)',
              borderRadius:10, padding:'10px 14px', marginBottom:14,
              fontSize:13, color:'var(--red)' }}>{err}</div>
          )}
          <button type="submit" disabled={loading} className="btn btn-gold"
            style={{ width:'100%', padding:'13px', fontSize:15,
              opacity:loading?0.7:1, borderRadius:12 }}>
            {loading ? <Loader2 size={16} style={{ animation:'spin 1s linear infinite' }} /> : 'Reset Password'}
          </button>
        </form>
      )}

      <Link href="/auth/login"
        style={{ display:'block', textAlign:'center', marginTop:20,
          fontSize:13, color:'var(--text3)', textDecoration:'none' }}>
        ← Back to login
      </Link>
    </div>
  )
}
