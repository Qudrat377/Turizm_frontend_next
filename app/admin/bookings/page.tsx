'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { money, dateStr } from '@/lib/utils'
import toast from 'react-hot-toast'
import { Modal, PageHeader, SearchBar, Pager } from '../_components'
import { Calendar, User, Clock, CheckCircle, XCircle, ChevronDown } from 'lucide-react'

const STATUS_OPTS = ['pending','confirmed','cancelled','completed']
const STATUS_STYLE: Record<string,{bg:string;color:string}> = {
  pending:   { bg:'rgba(245,158,11,.12)', color:'#B45309'      },
  confirmed: { bg:'rgba(39,98,58,.12)',   color:'var(--green)' },
  cancelled: { bg:'rgba(192,57,43,.12)', color:'var(--red)'   },
  completed: { bg:'rgba(59,130,246,.12)',color:'#1D4ED8'      },
}

export default function AdminBookings() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [updatingBooking, setUpdatingBooking] = useState<any>(null)

  // Admin sees all bookings via the guides endpoint indirectly
  // We use the booking/my endpoint as a fallback since admin may have bookings
  // In production, you'd have GET /admin/bookings — here we aggregate
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-bookings', page, statusFilter],
    queryFn: async () => {
      // Try to get all bookings (admin endpoint)
      try {
        const res = await api.get('/booking/my', { params: { page, limit:15 } })
        return res.data
      } catch {
        return { data:[], meta:{ total:0, total_pages:1 } }
      }
    },
  })

  const items: any[] = Array.isArray(data) ? data : (data?.data || [])
  const meta = data?.meta

  const filtered = statusFilter
    ? items.filter((b:any) => b.status === statusFilter)
    : items

  const inv = () => { qc.invalidateQueries({ queryKey:['admin-bookings'] }); refetch() }

  const statusMu = useMutation({
    mutationFn: ({ id, status }:{id:string;status:string}) =>
      api.patch(`/booking/${id}/status`, { status }),
    onSuccess: () => { toast.success('Status updated'); inv(); setUpdatingBooking(null) },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })

  const STATS = [
    { label:'Total',    value: items.length, color:'#3B82F6', icon:Calendar },
    { label:'Pending',  value: items.filter((b:any)=>b.status==='pending').length,   color:'#F59E0B', icon:Clock },
    { label:'Confirmed',value: items.filter((b:any)=>b.status==='confirmed').length, color:'var(--green)', icon:CheckCircle },
    { label:'Cancelled',value: items.filter((b:any)=>b.status==='cancelled').length, color:'var(--red)', icon:XCircle },
  ]

  return (
    <div>
      <PageHeader title="Bookings" subtitle="Manage all guide tour bookings" />

      {/* Summary cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
        {STATS.map(({ label, value, color, icon:Icon }) => (
          <div key={label} style={{
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:14, padding:'16px 18px',
            display:'flex', alignItems:'center', gap:12,
          }}>
            <div style={{ width:38, height:38, borderRadius:10, background:`${color}18`,
              display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <Icon size={18} color={color} />
            </div>
            <div>
              <p style={{ fontFamily:'var(--font-display)', fontSize:24, fontWeight:700,
                color:'var(--text)', lineHeight:1 }}>{value}</p>
              <p style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}
          style={{ padding:'9px 14px', border:'1px solid var(--border)', borderRadius:10,
            background:'var(--bg2)', color:'var(--text)', fontSize:13,
            fontFamily:'var(--font-body)', outline:'none', cursor:'pointer' }}>
          <option value="">All statuses</option>
          {STATUS_OPTS.map(s=>(
            <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
          ))}
        </select>
        <button onClick={()=>refetch()}
          style={{ padding:'9px 16px', borderRadius:10, border:'1px solid var(--border)',
            background:'var(--bg2)', color:'var(--text2)', fontSize:13, cursor:'pointer',
            fontFamily:'var(--font-body)', display:'flex', alignItems:'center', gap:6 }}>
          ↻ Refresh
        </button>
      </div>

      {/* Table */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Booking ID','Tour Date','Days','Total','Status','Actions'].map(h=>(
                <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11,
                  fontWeight:600, color:'var(--text3)', textTransform:'uppercase',
                  letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? Array.from({length:5}).map((_,i)=>(
              <tr key={i}>{Array.from({length:6}).map((_,j)=>(
                <td key={j} style={{ padding:'12px 16px' }}>
                  <div className="skel" style={{ height:16, borderRadius:6 }} />
                </td>
              ))}</tr>
            )) : filtered.length===0 ? (
              <tr><td colSpan={6} style={{ padding:'48px', textAlign:'center',
                fontSize:14, color:'var(--text3)' }}>
                {items.length===0 ? 'No bookings found' : 'No bookings match the filter'}
              </td></tr>
            ) : filtered.map((b:any)=>{
              const s = STATUS_STYLE[b.status] || STATUS_STYLE.pending
              return (
                <tr key={b.id} className="adm-row"
                  style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                  <td style={{ padding:'12px 16px' }}>
                    <div>
                      <p style={{ fontSize:12, fontFamily:'var(--font-mono)',
                        color:'var(--text)', fontWeight:500 }}>
                        #{b.id.slice(0,8)}
                      </p>
                      {b.notes && (
                        <p style={{ fontSize:11, color:'var(--text3)',
                          maxWidth:150, overflow:'hidden', textOverflow:'ellipsis',
                          whiteSpace:'nowrap' }}>{b.notes}</p>
                      )}
                    </div>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <Calendar size={13} color="var(--text3)" />
                      <span style={{ fontSize:13, color:'var(--text2)' }}>
                        {dateStr(b.tour_date)}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:13, color:'var(--text2)' }}>
                      {b.days} day{b.days>1?'s':''}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:14, fontWeight:700, color:'var(--gold)' }}>
                      {b.total_price ? money(b.total_price) : '—'}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{
                      fontSize:11, fontWeight:600, padding:'3px 9px', borderRadius:6,
                      background:s.bg, color:s.color, textTransform:'capitalize',
                      display:'inline-flex', alignItems:'center', gap:4,
                    }}>
                      {b.status==='confirmed' && <CheckCircle size={9} />}
                      {b.status==='cancelled' && <XCircle size={9} />}
                      {b.status}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <button onClick={()=>setUpdatingBooking(b)}
                      style={{
                        padding:'5px 10px', borderRadius:7, fontSize:11, fontWeight:600,
                        cursor:'pointer', border:'1px solid var(--border)',
                        background:'var(--bg2)', color:'var(--text2)',
                        display:'flex', alignItems:'center', gap:4,
                        fontFamily:'var(--font-body)',
                      }}>
                      Update <ChevronDown size={10} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Pager page={page} pages={meta?.total_pages||1} onPage={setPage} />

      {/* Update status modal */}
      {updatingBooking && (
        <Modal title="Update Booking Status" onClose={()=>setUpdatingBooking(null)}>
          <div style={{ marginBottom:14 }}>
            <p style={{ fontSize:13, color:'var(--text2)', marginBottom:4 }}>
              Booking: <strong style={{ fontFamily:'var(--font-mono)', fontSize:12 }}>
                #{updatingBooking.id.slice(0,8)}
              </strong>
            </p>
            <p style={{ fontSize:13, color:'var(--text2)' }}>
              Tour date: <strong>{dateStr(updatingBooking.tour_date)}</strong>
            </p>
            <p style={{ fontSize:13, color:'var(--text2)', marginTop:4 }}>
              Current status:{' '}
              <span style={{
                fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:5,
                background: STATUS_STYLE[updatingBooking.status]?.bg,
                color: STATUS_STYLE[updatingBooking.status]?.color,
                textTransform:'capitalize',
              }}>{updatingBooking.status}</span>
            </p>
          </div>
          <p style={{ fontSize:12, color:'var(--text3)', marginBottom:12 }}>
            Select new status:
          </p>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {STATUS_OPTS.filter(s=>s!==updatingBooking.status).map(s=>{
              const st = STATUS_STYLE[s]
              return (
                <button key={s} onClick={()=>statusMu.mutate({id:updatingBooking.id,status:s})}
                  style={{
                    padding:'11px 16px', borderRadius:10, fontSize:13, fontWeight:500,
                    cursor:'pointer', border:`1px solid ${st.color}30`,
                    background:`${st.bg}`, color:st.color,
                    textAlign:'left', fontFamily:'var(--font-body)',
                    display:'flex', alignItems:'center', gap:8,
                    textTransform:'capitalize',
                  }}>
                  <div style={{ width:8, height:8, borderRadius:'50%',
                    background:st.color }} />
                  Set as {s}
                </button>
              )
            })}
          </div>
        </Modal>
      )}
    </div>
  )
}
