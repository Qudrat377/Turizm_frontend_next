'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { events as evtSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money, shortDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import Image from 'next/image'
import {
  Modal, Field, Input, Textarea, Select, ImageField,
  SubmitBtn, EditBtn, DeleteBtn, AddBtn, PageHeader,
  SearchBar, ConfirmDelete, Pager,
} from '../_components'

const STATUS_OPTS = ['draft','published','cancelled','postponed','completed']
const STATUS_COLOR: Record<string,string> = {
  draft:'#6B7280', published:'#10B981', cancelled:'#EF4444',
  postponed:'#F59E0B', completed:'#3B82F6',
}

function EventForm({ initial, onSave, onClose }: {
  initial?: any; onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    title:     initial?.title || '',
    description: initial?.description || '',
    organizer: initial?.organizer || '',
    location:  initial?.location || '',
    start_date:initial?.start_date ? initial.start_date.slice(0,16) : '',
    end_date:  initial?.end_date   ? initial.end_date.slice(0,16)   : '',
    price:     initial?.price ?? 0,
    capacity:  initial?.capacity || '',
  })
  const [file, setFile] = useState<File|null>(null)
  const [loading, setLoading] = useState(false)
  const set = (k:string, v:any) => setForm(f=>({...f,[k]:v}))

  const submit = async (e:React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v]) => { if (v!==''&&v!==null) fd.append(k,String(v)) })
      if (file) fd.append('file', file)
      await onSave(fd)
      onClose()
    } catch (ex:any) {
      toast.error(ex?.response?.data?.detail || 'Error')
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit}>
      <Field label="Event Title" required>
        <Input value={form.title} onChange={e=>set('title',e.target.value)} required />
      </Field>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
        <div style={{ paddingRight:8 }}>
          <Field label="Organizer">
            <Input value={form.organizer} onChange={e=>set('organizer',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Location">
            <Input value={form.location} onChange={e=>set('location',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Start Date" required>
            <Input type="datetime-local" value={form.start_date}
              onChange={e=>set('start_date',e.target.value)} required />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="End Date">
            <Input type="datetime-local" value={form.end_date}
              onChange={e=>set('end_date',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Price ($)">
            <Input type="number" min={0} step="0.01" value={form.price}
              onChange={e=>set('price',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Capacity">
            <Input type="number" min={1} value={form.capacity}
              onChange={e=>set('capacity',e.target.value)} placeholder="Optional" />
          </Field>
        </div>
      </div>
      <Field label="Description">
        <Textarea rows={3} value={form.description} onChange={e=>set('description',e.target.value)} />
      </Field>
      <ImageField label="Event Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label={initial?'Update Event':'Add Event'} />
    </form>
  )
}

export default function AdminEvents() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<any>(null)
  const [updatingStatus, setUpdatingStatus] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-events', page, search, statusFilter],
    queryFn: () => evtSvc.list({
      page, limit:10, order:'desc',
      ...(search       && { search }),
      ...(statusFilter && { status: statusFilter }),
    }).then(r=>r.data),
  })
  const items:any[] = data?.data || []
  const meta = data?.meta
  const inv = () => qc.invalidateQueries({ queryKey:['admin-events'] })

  const createMu = useMutation({
    mutationFn: (fd:FormData) => evtSvc.create(Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Event added'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const updateMu = useMutation({
    mutationFn: ({ id, fd }:{id:string;fd:FormData}) => evtSvc.update(id,Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Updated'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const deleteMu = useMutation({
    mutationFn: (id:string) => import('@/lib/api').then(m=>m.api.delete(`/events/${id}`)),
    onSuccess: () => { toast.success('Deleted'); inv(); setDeleting(null) },
  })
  const statusMu = useMutation({
    mutationFn: ({ id, status }:{id:string;status:string}) => evtSvc.status(id, status),
    onSuccess: () => { toast.success('Status updated'); inv(); setUpdatingStatus(null) },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })

  return (
    <div>
      <PageHeader title="Events" subtitle={meta?`${meta.total} total events`:''}
        action={<AddBtn onClick={()=>setShowAdd(true)} label="Add Event" />} />

      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        <SearchBar value={search} onChange={v=>{setSearch(v);setPage(1)}} placeholder="Search events…" />
        <select value={statusFilter} onChange={e=>{setStatusFilter(e.target.value);setPage(1)}}
          style={{ padding:'8px 12px', border:'1px solid var(--border)', borderRadius:10,
            background:'var(--bg2)', color:'var(--text)', fontSize:13,
            fontFamily:'var(--font-body)', outline:'none', cursor:'pointer' }}>
          <option value="">All statuses</option>
          {STATUS_OPTS.map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
      </div>

      <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Event','Date','Price','Status','Actions'].map(h=>(
                <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11,
                  fontWeight:600, color:'var(--text3)', textTransform:'uppercase',
                  letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? Array.from({length:5}).map((_,i)=>(
              <tr key={i}>{Array.from({length:5}).map((_,j)=>(
                <td key={j} style={{ padding:'12px 16px' }}>
                  <div className="skel" style={{ height:16, borderRadius:6 }} />
                </td>
              ))}</tr>
            )) : items.length===0 ? (
              <tr><td colSpan={5} style={{ padding:'48px', textAlign:'center',
                fontSize:14, color:'var(--text3)' }}>No events found</td></tr>
            ) : items.map((e:any)=>(
              <tr key={e.id} className="adm-row"
                style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:40, height:40, borderRadius:9, overflow:'hidden',
                      background:'var(--gold)', flexShrink:0, position:'relative',
                      display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {e.image
                        ? <Image src={imgUrl('event',e.image)!} alt={e.title}
                            fill style={{ objectFit:'cover' }} />
                        : <span style={{ fontSize:18 }}>🎭</span>
                      }
                    </div>
                    <div>
                      <p style={{ fontSize:13, fontWeight:600, color:'var(--text)',
                        maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {e.title}
                      </p>
                      <p style={{ fontSize:11, color:'var(--text3)' }}>
                        {e.location || 'No location'}
                      </p>
                    </div>
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:12, color:'var(--text2)' }}>
                    {shortDate(e.start_date)}
                  </span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--gold)' }}>
                    {e.price === 0 ? 'Free' : money(e.price)}
                  </span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <button onClick={()=>setUpdatingStatus(e)} style={{
                    fontSize:11, fontWeight:600, padding:'3px 9px', borderRadius:6,
                    background:`${STATUS_COLOR[e.status]||'#6B7280'}18`,
                    color:STATUS_COLOR[e.status]||'#6B7280', border:'none',
                    cursor:'pointer', fontFamily:'var(--font-body)',
                    textTransform:'capitalize',
                  }}>{e.status}</button>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    <EditBtn onClick={()=>setEditing(e)} />
                    <DeleteBtn onClick={()=>setDeleting(e)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager page={page} pages={meta?.total_pages||1} onPage={setPage} />

      {showAdd && (
        <Modal title="Add Event" onClose={()=>setShowAdd(false)}>
          <EventForm onSave={async fd=>{await createMu.mutateAsync(fd)}} onClose={()=>setShowAdd(false)} />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit Event" onClose={()=>setEditing(null)}>
          <EventForm initial={editing}
            onSave={async fd=>{await updateMu.mutateAsync({id:editing.id,fd})}}
            onClose={()=>setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDelete name={deleting.title}
          onConfirm={()=>deleteMu.mutate(deleting.id)}
          onCancel={()=>setDeleting(null)} />
      )}

      {/* Update status modal */}
      {updatingStatus && (
        <Modal title="Update Event Status" onClose={()=>setUpdatingStatus(null)}>
          <p style={{ fontSize:13, color:'var(--text2)', marginBottom:14 }}>
            Current status: <strong style={{ color:STATUS_COLOR[updatingStatus.status] }}>
              {updatingStatus.status}
            </strong>
          </p>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {STATUS_OPTS.filter(s=>s!==updatingStatus.status).map(s=>(
              <button key={s} onClick={()=>statusMu.mutate({id:updatingStatus.id,status:s})}
                style={{
                  padding:'10px 14px', borderRadius:10, fontSize:13, fontWeight:500,
                  cursor:'pointer', border:'1px solid var(--border)',
                  background:'var(--bg2)', color:'var(--text)',
                  textAlign:'left', fontFamily:'var(--font-body)',
                  display:'flex', alignItems:'center', gap:8,
                  textTransform:'capitalize',
                }}>
                <div style={{ width:8, height:8, borderRadius:'50%',
                  background:STATUS_COLOR[s]||'#6B7280' }} />
                {s}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}
