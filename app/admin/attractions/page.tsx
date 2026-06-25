'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { attractions as attrSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import toast from 'react-hot-toast'
import Image from 'next/image'
import {
  Modal, Field, Input, Textarea, Select, ImageField,
  SubmitBtn, EditBtn, DeleteBtn, AddBtn, PageHeader,
  SearchBar, ConfirmDelete, StatusBadge, Pager,
} from '../_components'
import { api } from '@/lib/api'

function AttractionForm({ initial, onSave, onClose }: {
  initial?: any; onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    name:        initial?.name || '',
    description: initial?.description || '',
    address:     initial?.address || '',
    latitude:    initial?.latitude || '',
    longitude:   initial?.longitude || '',
    is_public:   initial?.is_public ?? true,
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
      <Field label="Attraction Name" required>
        <Input value={form.name} onChange={e=>set('name',e.target.value)} required />
      </Field>
      <Field label="Address" required>
        <Input value={form.address} onChange={e=>set('address',e.target.value)} required />
      </Field>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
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
        <Textarea rows={3} value={form.description}
          onChange={e=>set('description',e.target.value)} />
      </Field>
      <Field label="Visibility">
        <Select value={String(form.is_public)}
          onChange={e=>set('is_public',e.target.value==='true')}>
          <option value="true">Public</option>
          <option value="false">Private</option>
        </Select>
      </Field>
      <ImageField label="Attraction Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label={initial?'Update Attraction':'Add Attraction'} />
    </form>
  )
}

export default function AdminAttractions() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-attractions', page, search],
    queryFn: () => attrSvc.list({ page, limit:10, ...(search&&{search}) }).then(r=>r.data),
  })
  const items:any[] = data?.data || []
  const meta = data?.meta
  const inv = () => qc.invalidateQueries({ queryKey:['admin-attractions'] })

  const createMu = useMutation({
    mutationFn: (fd:FormData) => api.post('/attraction/', fd, { headers:{'Content-Type':'multipart/form-data'} }),
    onSuccess: () => { toast.success('Attraction added'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const updateMu = useMutation({
    mutationFn: ({ id,fd }:{id:string;fd:FormData}) =>
      api.patch(`/attraction/${id}`, fd, { headers:{'Content-Type':'multipart/form-data'} }),
    onSuccess: () => { toast.success('Updated'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const deleteMu = useMutation({
    mutationFn: (id:string) => api.delete(`/attraction/${id}`),
    onSuccess: () => { toast.success('Deleted'); inv(); setDeleting(null) },
  })

  return (
    <div>
      <PageHeader title="Attractions" subtitle={meta?`${meta.total} attractions`:''}
        action={<AddBtn onClick={()=>setShowAdd(true)} label="Add Attraction" />} />
      <div style={{ display:'flex', gap:10, marginBottom:16 }}>
        <SearchBar value={search} onChange={v=>{setSearch(v);setPage(1)}}
          placeholder="Search attractions…" />
      </div>

      <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Attraction','Address','Visibility','Views','Actions'].map(h=>(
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
                fontSize:14, color:'var(--text3)' }}>No attractions found</td></tr>
            ) : items.map((a:any)=>(
              <tr key={a.id} className="adm-row"
                style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:40, height:40, borderRadius:9, overflow:'hidden',
                      background:'var(--bg3)', flexShrink:0, position:'relative' }}>
                      {a.image
                        ? <Image src={imgUrl('attraction',a.image)!} alt={a.name}
                            fill style={{ objectFit:'cover' }} />
                        : <div style={{ width:'100%', height:'100%', display:'flex',
                            alignItems:'center', justifyContent:'center', fontSize:18 }}>🗿</div>
                      }
                    </div>
                    <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{a.name}</p>
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:12, color:'var(--text3)', maxWidth:180,
                    overflow:'hidden', textOverflow:'ellipsis', display:'block',
                    whiteSpace:'nowrap' }}>{a.address}</span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <StatusBadge active={a.is_public} />
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:13, color:'var(--text2)' }}>{a.views_count}</span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    <EditBtn onClick={()=>setEditing(a)} />
                    <DeleteBtn onClick={()=>setDeleting(a)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager page={page} pages={meta?.total_pages||1} onPage={setPage} />

      {showAdd && (
        <Modal title="Add Attraction" onClose={()=>setShowAdd(false)}>
          <AttractionForm
            onSave={async fd => { await createMu.mutateAsync(fd) }}
            onClose={()=>setShowAdd(false)} />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit Attraction" onClose={()=>setEditing(null)}>
          <AttractionForm initial={editing}
            onSave={async fd => { await updateMu.mutateAsync({id:editing.id,fd}) }}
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
