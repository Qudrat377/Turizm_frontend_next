'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { restaurants as restSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import toast from 'react-hot-toast'
import Image from 'next/image'
import {
  Modal, Field, Input, Textarea, Select, ImageField,
  SubmitBtn, EditBtn, DeleteBtn, RestoreBtn, AddBtn,
  PageHeader, SearchBar, ConfirmDelete, StatusBadge, Pager,
} from '../_components'


const PRICE_RANGES = ['$','$$','$$$','$$$$']

function RestForm({ initial, onSave, onClose }: {
  initial?: any; onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    name:                 initial?.name || '',
    description:          initial?.description || '',
    address:              initial?.address || '',
    latitude:             initial?.latitude || '',
    longitude:            initial?.longitude || '',
    price_range:          initial?.price_range || '',
    working_hours:        initial?.working_hours || '',
    is_booking_available: initial?.is_booking_available ?? false,
  })
  const [file, setFile] = useState<File|null>(null)
  const [loading, setLoading] = useState(false)
  const set = (k:string, v:any) => setForm(f=>({...f,[k]:v}))

  const submit = async (e: React.FormEvent) => {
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
      <Field label="Restaurant Name" required>
        <Input value={form.name} onChange={e=>set('name',e.target.value)} required />
      </Field>
      <Field label="Address" required>
        <Input value={form.address} onChange={e=>set('address',e.target.value)} required />
      </Field>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
        <div style={{ paddingRight:8 }}>
          <Field label="Price Range">
            <Select value={form.price_range} onChange={e=>set('price_range',e.target.value)}>
              <option value="">— Select —</option>
              {PRICE_RANGES.map(p=><option key={p} value={p}>{p}</option>)}
            </Select>
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Working Hours">
            <Input value={form.working_hours} onChange={e=>set('working_hours',e.target.value)}
              placeholder="09:00 - 22:00" />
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
      <Field label="Booking Available">
        <Select value={String(form.is_booking_available)}
          onChange={e=>set('is_booking_available',e.target.value==='true')}>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </Select>
      </Field>
      <ImageField label="Restaurant Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label={initial?'Update Restaurant':'Add Restaurant'} />
    </form>
  )
}

export default function AdminRestaurants() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-rests', page, search],
    queryFn: () => restSvc.list({ page, limit:10, ...(search&&{search}) }).then(r=>r.data),
  })
  const items:any[] = data?.data || []
  const meta = data?.meta
  const inv = () => qc.invalidateQueries({ queryKey:['admin-rests'] })

  const createMu = useMutation({
    mutationFn: (fd:FormData) => restSvc.create(Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Restaurant added'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const updateMu = useMutation({
    mutationFn: ({ id, fd }:{id:string;fd:FormData}) => restSvc.update(id,Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Updated'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const deleteMu = useMutation({
    mutationFn: (id:string) => import('@/lib/api').then(m=>m.api.delete(`/restaurant/${id}`)),
    onSuccess: () => { toast.success('Deleted'); inv(); setDeleting(null) },
  })
  const restoreMu = useMutation({
    mutationFn: (id:string) => restSvc.restore(id),
    onSuccess: () => { toast.success('Restored'); inv() },
  })

  return (
    <div>
      <PageHeader title="Restaurants" subtitle={meta?`${meta.total} total`:''} 
        action={<AddBtn onClick={()=>setShowAdd(true)} label="Add Restaurant" />} />
      <div style={{ display:'flex', gap:10, marginBottom:16 }}>
        <SearchBar value={search} onChange={v=>{setSearch(v);setPage(1)}} placeholder="Search restaurants…" />
      </div>

      <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Restaurant','Price Range','Booking','Rating','Actions'].map(h=>(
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
                fontSize:14, color:'var(--text3)' }}>No restaurants found</td></tr>
            ) : items.map((r:any)=>(
              <tr key={r.id} className="adm-row"
                style={{ borderBottom:'1px solid var(--border)', transition:'background .12s',
                  opacity: r.deleted_at ? 0.5 : 1 }}>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:40, height:40, borderRadius:9, overflow:'hidden',
                      background:'var(--bg3)', flexShrink:0, position:'relative' }}>
                      {r.image
                        ? <Image src={imgUrl('restaurant',r.image)!} alt={r.name}
                            fill style={{ objectFit:'cover' }} />
                        : <div style={{ width:'100%', height:'100%', display:'flex',
                            alignItems:'center', justifyContent:'center', fontSize:18 }}>🍽</div>
                      }
                    </div>
                    <div>
                      <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{r.name}</p>
                      <p style={{ fontSize:11, color:'var(--text3)' }}>{r.address}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:13, fontWeight:700, color:'var(--gold)' }}>
                    {r.price_range || '—'}
                  </span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <StatusBadge active={r.is_booking_available} />
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                    <span style={{ fontSize:13, fontWeight:600 }}>★ {r.rating.toFixed(1)}</span>
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    {r.deleted_at ? (
                      <RestoreBtn onClick={()=>restoreMu.mutate(r.id)} />
                    ) : (
                      <>
                        <EditBtn onClick={()=>setEditing(r)} />
                        <DeleteBtn onClick={()=>setDeleting(r)} />
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager page={page} pages={meta?.total_pages||1} onPage={setPage} />

      {showAdd && (
        <Modal title="Add Restaurant" onClose={()=>setShowAdd(false)}>
          <RestForm onSave={async fd=>{await createMu.mutateAsync(fd)}} onClose={()=>setShowAdd(false)} />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit Restaurant" onClose={()=>setEditing(null)}>
          <RestForm initial={editing}
            onSave={async fd=>{await updateMu.mutateAsync({id:editing.id,fd})}}
            onClose={()=>setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDelete name={deleting.name}
          onConfirm={()=>deleteMu.mutate(deleting.id)}
          onCancel={()=>setDeleting(null)} />
      )}
    </div>
  )
}
