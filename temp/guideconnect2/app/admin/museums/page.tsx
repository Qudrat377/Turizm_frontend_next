'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { museums as museumSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import toast from 'react-hot-toast'
import Image from 'next/image'
import Link from 'next/link'
import {
  Modal, Field, Input, Textarea, Select, ImageField,
  SubmitBtn, EditBtn, DeleteBtn, AddBtn, PageHeader,
  SearchBar, ConfirmDelete, StatusBadge, Pager,
} from '../_components'
import { Star } from 'lucide-react'

function MuseumForm({ initial, onSave, onClose }: {
  initial?: any; onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    name:         initial?.name || '',
    description:  initial?.description || '',
    address:      initial?.address || '',
    latitude:     initial?.latitude || '',
    longitude:    initial?.longitude || '',
    working_hours:initial?.working_hours || '',
    ticket_price: initial?.ticket_price || '',
    phone:        initial?.phone || '',
    website:      initial?.website || '',
    is_active:    initial?.is_active ?? true,
  })
  const [file, setFile] = useState<File|null>(null)
  const [loading, setLoading] = useState(false)
  const set = (k:string, v:any) => setForm(f=>({...f,[k]:v}))

  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v])=>{ if(v!==''&&v!==null) fd.append(k,String(v)) })
      if (file) fd.append('file',file)
      await onSave(fd); onClose()
    } catch (ex:any) { toast.error(ex?.response?.data?.detail||'Error') }
    finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit}>
      <Field label="Museum Name" required>
        <Input value={form.name} onChange={e=>set('name',e.target.value)} required />
      </Field>
      <Field label="Address" required>
        <Input value={form.address} onChange={e=>set('address',e.target.value)} required />
      </Field>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
        <div style={{ paddingRight:8 }}>
          <Field label="Working Hours">
            <Input value={form.working_hours} onChange={e=>set('working_hours',e.target.value)}
              placeholder="09:00 - 18:00" />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Ticket Price ($)">
            <Input type="number" min={0} step="0.01" value={form.ticket_price}
              onChange={e=>set('ticket_price',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Phone">
            <Input value={form.phone} onChange={e=>set('phone',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Website">
            <Input value={form.website} onChange={e=>set('website',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Latitude">
            <Input type="number" step="any" value={form.latitude}
              onChange={e=>set('latitude',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Longitude">
            <Input type="number" step="any" value={form.longitude}
              onChange={e=>set('longitude',e.target.value)} />
          </Field>
        </div>
      </div>
      <Field label="Description">
        <Textarea rows={3} value={form.description} onChange={e=>set('description',e.target.value)} />
      </Field>
      <Field label="Status">
        <Select value={String(form.is_active)} onChange={e=>set('is_active',e.target.value==='true')}>
          <option value="true">Active</option><option value="false">Inactive</option>
        </Select>
      </Field>
      <ImageField label="Museum Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label={initial?'Update Museum':'Add Museum'} />
    </form>
  )
}

export default function AdminMuseums() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-museums', page, search],
    queryFn: () => museumSvc.list({ page, limit:10, ...(search&&{search}) }).then(r=>r.data),
  })
  const items:any[] = data?.data || []
  const meta = data?.meta
  const inv = () => qc.invalidateQueries({ queryKey:['admin-museums'] })

  const createMu = useMutation({
    mutationFn: (fd:FormData) => museumSvc.create(Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Museum added'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const updateMu = useMutation({
    mutationFn: ({ id,fd }:{id:string;fd:FormData}) => museumSvc.update(id,Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Updated'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const deleteMu = useMutation({
    mutationFn: (id:string) => import('@/lib/api').then(m=>m.api.delete(`/museum/${id}`)),
    onSuccess: () => { toast.success('Deleted'); inv(); setDeleting(null) },
  })

  return (
    <div>
      <PageHeader title="Museums" subtitle={meta?`${meta.total} total museums`:''}
        action={<AddBtn onClick={()=>setShowAdd(true)} label="Add Museum" />} />
      <div style={{ display:'flex', gap:10, marginBottom:16 }}>
        <SearchBar value={search} onChange={v=>{setSearch(v);setPage(1)}} placeholder="Search museums…" />
      </div>
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Museum','Working Hours','Ticket','Rating','Status','Actions'].map(h=>(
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
            )) : items.length===0 ? (
              <tr><td colSpan={6} style={{ padding:'48px', textAlign:'center', fontSize:14, color:'var(--text3)' }}>No museums</td></tr>
            ) : items.map((m:any)=>(
              <tr key={m.id} className="adm-row" style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:40, height:40, borderRadius:9, overflow:'hidden', background:'var(--bg3)', flexShrink:0, position:'relative' }}>
                      {m.image
                        ? <Image src={imgUrl('museum',m.image)!} alt={m.name} fill style={{ objectFit:'cover' }} />
                        : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🏛</div>
                      }
                    </div>
                    <div>
                      <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{m.name}</p>
                      <p style={{ fontSize:11, color:'var(--text3)' }}>{m.address}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:12, color:'var(--text2)' }}>{m.working_hours||'—'}</span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--gold)' }}>
                    {m.ticket_price ? `$${m.ticket_price}` : 'Free'}
                  </span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ display:'flex', alignItems:'center', gap:3, fontSize:13 }}>
                    <Star size={11} fill="var(--gold)" color="var(--gold)" /> {m.rating.toFixed(1)}
                  </span>
                </td>
                <td style={{ padding:'12px 16px' }}><StatusBadge active={m.is_active} /></td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    <Link href={`/admin/museums/${m.id}`} style={{
                      padding:'5px 10px', borderRadius:7, fontSize:11, fontWeight:600,
                      cursor:'pointer', border:'1px solid rgba(16,185,129,.3)',
                      background:'rgba(16,185,129,.1)', color:'#10B981',
                      textDecoration:'none', display:'inline-flex', alignItems:'center', gap:4,
                    }}>Details</Link>
                    <EditBtn onClick={()=>setEditing(m)} />
                    <DeleteBtn onClick={()=>setDeleting(m)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={meta?.total_pages||1} onPage={setPage} />
      {showAdd && <Modal title="Add Museum" onClose={()=>setShowAdd(false)}>
        <MuseumForm onSave={async fd=>{await createMu.mutateAsync(fd)}} onClose={()=>setShowAdd(false)} />
      </Modal>}
      {editing && <Modal title="Edit Museum" onClose={()=>setEditing(null)}>
        <MuseumForm initial={editing} onSave={async fd=>{await updateMu.mutateAsync({id:editing.id,fd})}} onClose={()=>setEditing(null)} />
      </Modal>}
      {deleting && <ConfirmDelete name={deleting.name} onConfirm={()=>deleteMu.mutate(deleting.id)} onCancel={()=>setDeleting(null)} />}
    </div>
  )
}
