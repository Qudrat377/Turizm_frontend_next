'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { users } from '@/lib/services'
import toast from 'react-hot-toast'
import { Search, Shield, Ban, CheckCircle, ChevronLeft, ChevronRight, Trash2, UserCheck } from 'lucide-react'

const ROLE_MAP: Record<number,string> = { 0:'Tourist', 1:'Business', 2:'Guide', 3:'Admin', 4:'Superadmin' }
const ROLE_COLOR: Record<number,string> = { 0:'#6B7280', 1:'#F59E0B', 2:'#8B5CF6', 3:'#3B82F6', 4:'#EF4444' }

export default function AdminUsers() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [verifiedFilter, setVerifiedFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search, roleFilter, verifiedFilter, activeFilter],
    queryFn: () => users.list({
      page, limit: 12,
      ...(search         && { search }),
      ...(roleFilter     && { role: Number(roleFilter) }),
      ...(verifiedFilter && { is_verified: verifiedFilter === 'true' }),
      ...(activeFilter   && { is_active: activeFilter === 'true' }),
    }).then(r => r.data),
  })

  const items: any[] = data?.data || []
  const meta = data?.meta
  const pages = meta?.total_pages || 1

  const invalidate = () => qc.invalidateQueries({ queryKey:['admin-users'] })

  const approveMu = useMutation({
    mutationFn: (id: string) => users.approve(id),
    onSuccess: () => { toast.success('User approved'); invalidate() },
    onError: () => toast.error('Failed'),
  })
  const blockMu = useMutation({
    mutationFn: (id: string) => users.block(id),
    onSuccess: () => { toast.success('Status updated'); invalidate() },
    onError: () => toast.error('Failed'),
  })

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:26, fontWeight:600,
            color:'var(--text)', marginBottom:2 }}>Users</h1>
          <p style={{ fontSize:13, color:'var(--text3)' }}>
            {meta ? `${meta.total} total users` : 'Loading…'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display:'flex', flexWrap:'wrap', gap:10, marginBottom:20,
        padding:16, background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:14,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, flex:'1 1 220px',
          background:'var(--bg2)', border:'1px solid var(--border)',
          borderRadius:10, padding:'0 12px' }}>
          <Search size={14} color="var(--text3)" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name or email…"
            style={{ flex:1, background:'transparent', border:'none', outline:'none',
              fontSize:13, color:'var(--text)', padding:'9px 0',
              fontFamily:'var(--font-body)' }} />
        </div>
        {[
          { label:'Role', val:roleFilter, set:setRoleFilter, opts:[
            {v:'',l:'All roles'},{v:'0',l:'Tourist'},{v:'1',l:'Business'},
            {v:'2',l:'Guide'},{v:'3',l:'Admin'},{v:'4',l:'Superadmin'},
          ]},
          { label:'Verified', val:verifiedFilter, set:setVerifiedFilter, opts:[
            {v:'',l:'All'},{v:'true',l:'Verified'},{v:'false',l:'Unverified'},
          ]},
          { label:'Status', val:activeFilter, set:setActiveFilter, opts:[
            {v:'',l:'All'},{v:'true',l:'Active'},{v:'false',l:'Blocked'},
          ]},
        ].map(({ label, val, set, opts }) => (
          <select key={label} value={val}
            onChange={e => { set(e.target.value); setPage(1) }}
            style={{ padding:'8px 12px', border:'1px solid var(--border)', borderRadius:10,
              background:'var(--bg2)', color:'var(--text)', fontSize:13,
              fontFamily:'var(--font-body)', outline:'none', cursor:'pointer' }}>
            {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>
        ))}
        {(search || roleFilter || verifiedFilter || activeFilter) && (
          <button onClick={() => { setSearch(''); setRoleFilter(''); setVerifiedFilter(''); setActiveFilter(''); setPage(1) }}
            style={{ padding:'8px 14px', borderRadius:10, fontSize:13, cursor:'pointer',
              background:'rgba(192,57,43,.1)', color:'var(--red)',
              border:'1px solid rgba(192,57,43,.2)', fontFamily:'var(--font-body)' }}>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['User','Role','Status','Approved','Verified','Actions'].map(h => (
                <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11,
                  fontWeight:600, color:'var(--text3)', textTransform:'uppercase',
                  letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({length:6}).map((_, i) => (
                <tr key={i}>
                  {Array.from({length:6}).map((_, j) => (
                    <td key={j} style={{ padding:'12px 16px' }}>
                      <div className="skel" style={{ height:16, borderRadius:6 }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding:'48px', textAlign:'center',
                  fontSize:14, color:'var(--text3)' }}>
                  No users found
                </td>
              </tr>
            ) : items.map((u: any) => (
              <tr key={u.id} className="adm-row"
                style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                {/* User */}
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:32, height:32, borderRadius:8, background:'var(--gold)',
                      display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <span style={{ fontFamily:'var(--font-display)', fontSize:14,
                        fontWeight:600, color:'#000' }}>{u.name[0].toUpperCase()}</span>
                    </div>
                    <div>
                      <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{u.name}</p>
                      <p style={{ fontSize:11, color:'var(--text3)' }}>{u.email}</p>
                    </div>
                  </div>
                </td>
                {/* Role */}
                <td style={{ padding:'12px 16px' }}>
                  <span style={{
                    fontSize:11, fontWeight:600, padding:'3px 9px', borderRadius:6,
                    background:`${ROLE_COLOR[u.role]}15`, color:ROLE_COLOR[u.role],
                  }}>{ROLE_MAP[u.role] || 'Unknown'}</span>
                </td>
                {/* Active */}
                <td style={{ padding:'12px 16px' }}>
                  <span style={{
                    fontSize:11, fontWeight:600, padding:'3px 9px', borderRadius:6,
                    background: u.is_active ? 'rgba(39,98,58,.12)' : 'rgba(192,57,43,.12)',
                    color: u.is_active ? 'var(--green)' : 'var(--red)',
                  }}>{u.is_active ? 'Active' : 'Blocked'}</span>
                </td>
                {/* Approved */}
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:12, color: u.is_approved_by_admin ? 'var(--green)' : 'var(--text3)' }}>
                    {u.is_approved_by_admin ? '✓ Yes' : '— No'}
                  </span>
                </td>
                {/* Verified */}
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:12, color: u.is_verified ? 'var(--green)' : 'var(--text3)' }}>
                    {u.is_verified ? '✓ Yes' : '— No'}
                  </span>
                </td>
                {/* Actions */}
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    {!u.is_approved_by_admin && (
                      <button onClick={() => approveMu.mutate(u.id)}
                        title="Approve"
                        style={{
                          padding:'5px 10px', borderRadius:8, fontSize:11, fontWeight:600,
                          cursor:'pointer', border:'1px solid rgba(39,98,58,.3)',
                          background:'rgba(39,98,58,.1)', color:'var(--green)',
                          display:'flex', alignItems:'center', gap:4,
                          fontFamily:'var(--font-body)',
                        }}>
                        <UserCheck size={11} /> Approve
                      </button>
                    )}
                    <button onClick={() => blockMu.mutate(u.id)}
                      title={u.is_active ? 'Block' : 'Unblock'}
                      style={{
                        padding:'5px 10px', borderRadius:8, fontSize:11, fontWeight:600,
                        cursor:'pointer', fontFamily:'var(--font-body)',
                        border:`1px solid ${u.is_active ? 'rgba(192,57,43,.3)' : 'rgba(39,98,58,.3)'}`,
                        background: u.is_active ? 'rgba(192,57,43,.1)' : 'rgba(39,98,58,.1)',
                        color: u.is_active ? 'var(--red)' : 'var(--green)',
                        display:'flex', alignItems:'center', gap:4,
                      }}>
                      {u.is_active ? <><Ban size={11}/> Block</> : <><CheckCircle size={11}/> Unblock</>}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:8, marginTop:20 }}>
          <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1}
            style={{ padding:'7px 11px', borderRadius:9, border:'1px solid var(--border)',
              background:'transparent', cursor:'pointer', opacity:page===1?.4:1,
              display:'flex', alignItems:'center' }}>
            <ChevronLeft size={14} />
          </button>
          {Array.from({length:pages},(_,i)=>i+1).map(p=>(
            <button key={p} onClick={()=>setPage(p)}
              style={{
                width:33, height:33, borderRadius:9, border:'1px solid',
                borderColor:p===page?'var(--gold)':'var(--border)',
                background:p===page?'var(--gold)':'transparent',
                color:p===page?'#000':'var(--text2)',
                fontSize:13, cursor:'pointer', fontFamily:'var(--font-body)',
              }}>{p}</button>
          ))}
          <button onClick={() => setPage(p=>Math.min(pages,p+1))} disabled={page===pages}
            style={{ padding:'7px 11px', borderRadius:9, border:'1px solid var(--border)',
              background:'transparent', cursor:'pointer', opacity:page===pages?.4:1,
              display:'flex', alignItems:'center' }}>
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
