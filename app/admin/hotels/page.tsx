'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { hotels as hotelSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { money } from '@/lib/utils'
import toast from 'react-hot-toast'
import Image from 'next/image'
import {
  Modal, Field, Input, Textarea, Select, ImageField,
  SubmitBtn, EditBtn, DeleteBtn, AddBtn, PageHeader,
  SearchBar, ConfirmDelete, StatusBadge, Pager,
} from '../_components'
import { Star, MapPin } from 'lucide-react'

function HotelForm({ initial, onSave, onClose }: {
  initial?: any; onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    name:           initial?.name || '',
    description:    initial?.description || '',
    address:        initial?.address || '',
    latitude:       initial?.latitude || '',
    longitude:      initial?.longitude || '',
    stars:          initial?.stars || '',
    price_per_night:initial?.price_per_night || '',
    amenities:      initial?.amenities || '',
    phone:          initial?.phone || '',
    website:        initial?.website || '',
    is_active:      initial?.is_active ?? true,
  })
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => { if (v !== '' && v !== null) fd.append(k, String(v)) })
      if (file) fd.append('file', file)
      await onSave(fd)
      onClose()
    } catch (ex: any) {
      toast.error(ex?.response?.data?.detail || 'Error')
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
        <div style={{ paddingRight:8 }}>
          <Field label="Hotel Name" required>
            <Input value={form.name} onChange={e => set('name', e.target.value)} required />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Stars">
            <Select value={form.stars} onChange={e => set('stars', e.target.value)}>
              <option value="">— Select stars —</option>
              {[1,2,3,4,5].map(s => <option key={s} value={s}>{s} ★</option>)}
            </Select>
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Price per Night ($)">
            <Input type="number" min={0} step="0.01" value={form.price_per_night}
              onChange={e => set('price_per_night', e.target.value)} placeholder="e.g. 120" />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Phone">
            <Input value={form.phone} onChange={e => set('phone', e.target.value)}
              placeholder="+1 234 567 890" />
          </Field>
        </div>
      </div>

      <Field label="Address" required>
        <Input value={form.address} onChange={e => set('address', e.target.value)} required
          placeholder="123 Main St, City" />
      </Field>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
        <div style={{ paddingRight:8 }}>
          <Field label="Latitude">
            <Input type="number" step="any" value={form.latitude}
              onChange={e => set('latitude', e.target.value)} placeholder="41.2995" />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Longitude">
            <Input type="number" step="any" value={form.longitude}
              onChange={e => set('longitude', e.target.value)} placeholder="69.2401" />
          </Field>
        </div>
      </div>

      <Field label="Description">
        <Textarea rows={3} value={form.description}
          onChange={e => set('description', e.target.value)} />
      </Field>

      <Field label="Amenities (comma separated)">
        <Input value={form.amenities} onChange={e => set('amenities', e.target.value)}
          placeholder="WiFi, Pool, Gym, Breakfast" />
      </Field>

      <Field label="Website">
        <Input value={form.website} onChange={e => set('website', e.target.value)}
          placeholder="https://hotel.com" />
      </Field>

      <Field label="Status">
        <Select value={String(form.is_active)} onChange={e => set('is_active', e.target.value==='true')}>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>
      </Field>

      <ImageField label="Hotel Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label={initial ? 'Update Hotel' : 'Add Hotel'} />
    </form>
  )
}

export default function AdminHotels() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-hotels', page, search],
    queryFn: () => hotelSvc.list({ page, limit:10, ...(search&&{search}) }).then(r => r.data),
  })
  const items: any[] = data?.data || []
  const meta = data?.meta
  const inv = () => qc.invalidateQueries({ queryKey:['admin-hotels'] })

  const createMu = useMutation({
    mutationFn: (fd: FormData) => hotelSvc.create(Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Hotel added'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail || 'Failed'),
  })
  const updateMu = useMutation({
    mutationFn: ({ id, fd }: { id:string; fd:FormData }) =>
      hotelSvc.update(id, Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Hotel updated'); inv() },
    onError: (e:any) => toast.error(e?.response?.data?.detail || 'Failed'),
  })
  const deleteMu = useMutation({
    mutationFn: (id:string) => import('@/lib/api').then(m => m.api.delete(`/hotel/${id}`)),
    onSuccess: () => { toast.success('Hotel deleted'); inv(); setDeleting(null) },
    onError: () => toast.error('Failed'),
  })

  return (
    <div>
      <PageHeader
        title="Hotels"
        subtitle={meta ? `${meta.total} total hotels` : ''}
        action={<AddBtn onClick={() => setShowAdd(true)} label="Add Hotel" />}
      />
      <div style={{ display:'flex', gap:10, marginBottom:16 }}>
        <SearchBar value={search} onChange={v => { setSearch(v); setPage(1) }}
          placeholder="Search hotels…" />
      </div>

      <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Hotel','Stars','Price/Night','Rating','Status','Actions'].map(h => (
                <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11,
                  fontWeight:600, color:'var(--text3)', textTransform:'uppercase',
                  letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? Array.from({length:5}).map((_,i) => (
              <tr key={i}>{Array.from({length:6}).map((_,j) => (
                <td key={j} style={{ padding:'12px 16px' }}>
                  <div className="skel" style={{ height:16, borderRadius:6 }} />
                </td>
              ))}</tr>
            )) : items.length === 0 ? (
              <tr><td colSpan={6} style={{ padding:'48px', textAlign:'center',
                fontSize:14, color:'var(--text3)' }}>No hotels found</td></tr>
            ) : items.map((h: any) => (
              <tr key={h.id} className="adm-row"
                style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:40, height:40, borderRadius:9, overflow:'hidden',
                      background:'var(--bg3)', flexShrink:0, position:'relative' }}>
                      {h.image
                        ? <Image src={imgUrl('hotel',h.image)!} alt={h.name}
                            fill style={{ objectFit:'cover' }} />
                        : <div style={{ width:'100%', height:'100%', display:'flex',
                            alignItems:'center', justifyContent:'center', fontSize:18 }}>🏨</div>
                      }
                    </div>
                    <div>
                      <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{h.name}</p>
                      <p style={{ fontSize:11, color:'var(--text3)', display:'flex',
                        alignItems:'center', gap:3 }}>
                        <MapPin size={10} /> {h.address}
                      </p>
                    </div>
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:1 }}>
                    {h.stars && Array.from({length:h.stars}).map((_:any, i:number) => (
                      <Star key={i} size={12} fill="var(--gold)" color="var(--gold)" />
                    ))}
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--gold)' }}>
                    {h.price_per_night ? money(h.price_per_night) : '—'}
                  </span>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                    <Star size={12} fill="var(--gold)" color="var(--gold)" />
                    <span style={{ fontSize:13 }}>{h.rating.toFixed(1)}</span>
                  </div>
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <StatusBadge active={h.is_active} />
                </td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    <EditBtn onClick={() => setEditing(h)} />
                    <DeleteBtn onClick={() => setDeleting(h)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager page={page} pages={meta?.total_pages||1} onPage={setPage} />

      {showAdd && (
        <Modal title="Add New Hotel" onClose={() => setShowAdd(false)}>
          <HotelForm
            onSave={async fd => { await createMu.mutateAsync(fd) }}
            onClose={() => setShowAdd(false)} />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit Hotel" onClose={() => setEditing(null)}>
          <HotelForm
            initial={editing}
            onSave={async fd => { await updateMu.mutateAsync({ id: editing.id, fd }) }}
            onClose={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDelete
          name={deleting.name}
          onConfirm={() => deleteMu.mutate(deleting.id)}
          onCancel={() => setDeleting(null)} />
      )}
    </div>
  )
}
