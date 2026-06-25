'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { guides as guideSvc } from '@/lib/services'
import { imgUrl } from '@/lib/api'
import { parseLangs } from '@/lib/utils'
import toast from 'react-hot-toast'
import Image from 'next/image'
import {
  Modal, Field, Input, Textarea, Select, ImageField,
  SubmitBtn, EditBtn, DeleteBtn, AddBtn, PageHeader,
  SearchBar, ConfirmDelete, StatusBadge, Pager,
} from '../_components'
import { Star } from 'lucide-react'

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday']

function GuideForm({ initial, onSave, onClose }: {
  initial?: any; onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    name:                initial?.name || '',
    birth_date:          initial?.birth_date || '',
    years_of_experience: initial?.years_of_experience || 0,
    bio:                 initial?.bio || '',
    languages:           parseLangs(initial?.languages).join(', '),
    daily_rate:          initial?.daily_rate || '',
    available_days:      parseLangs(initial?.available_days),
    is_active:           initial?.is_active ?? true,
  })
  const [file, setFile] = useState<File|null>(null)
  const [loading, setLoading] = useState(false)

  const set = (k: string, v: any) => setForm(f => ({...f, [k]:v}))
  const toggleDay = (d: string) => set('available_days',
    form.available_days.includes(d)
      ? form.available_days.filter((x:string)=>x!==d)
      : [...form.available_days, d]
  )

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const langs = form.languages.split(',').map((l:string)=>l.trim()).filter(Boolean)
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('birth_date', form.birth_date)
      fd.append('years_of_experience', String(form.years_of_experience))
      fd.append('bio', form.bio)
      fd.append('languages', JSON.stringify(langs))
      fd.append('available_days', JSON.stringify(form.available_days))
      if (form.daily_rate) fd.append('daily_rate', String(form.daily_rate))
      fd.append('is_active', String(form.is_active))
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
          <Field label="Full Name" required>
            <Input value={form.name} onChange={e=>set('name',e.target.value)} required />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Birth Date" required>
            <Input type="date" value={form.birth_date} onChange={e=>set('birth_date',e.target.value)} required />
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Years of Experience">
            <Input type="number" min={0} value={form.years_of_experience}
              onChange={e=>set('years_of_experience',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Daily Rate ($)">
            <Input type="number" min={0} step="0.01" value={form.daily_rate}
              onChange={e=>set('daily_rate',e.target.value)} placeholder="e.g. 80" />
          </Field>
        </div>
      </div>

      <Field label="Bio" required>
        <Textarea rows={3} value={form.bio} onChange={e=>set('bio',e.target.value)} required />
      </Field>

      <Field label="Languages (comma separated)">
        <Input value={form.languages} onChange={e=>set('languages',e.target.value)}
          placeholder="English, Spanish, French" />
      </Field>

      <Field label="Available Days">
        <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
          {DAYS.map(d => (
            <button key={d} type="button" onClick={() => toggleDay(d)}
              style={{
                padding:'5px 12px', borderRadius:99, fontSize:12, cursor:'pointer',
                fontFamily:'var(--font-body)', textTransform:'capitalize',
                background: form.available_days.includes(d) ? 'var(--gold)' : 'var(--bg2)',
                color: form.available_days.includes(d) ? '#000' : 'var(--text2)',
                border:`1px solid ${form.available_days.includes(d) ? 'var(--gold)' : 'var(--border)'}`,
              }}>{d}</button>
          ))}
        </div>
      </Field>

      <Field label="Status">
        <Select value={String(form.is_active)}
          onChange={e => set('is_active', e.target.value === 'true')}>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>
      </Field>

      <ImageField label="Photo" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label={initial ? 'Update Guide' : 'Add Guide'} />
    </form>
  )
}

export default function AdminGuides() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-guides', page, search],
    queryFn: () => guideSvc.list({ page, limit:10, ...(search&&{search}) }).then(r=>r.data),
  })
  const items: any[] = data?.data || []
  const meta = data?.meta

  const inv = () => qc.invalidateQueries({ queryKey:['admin-guides'] })

  const createMu = useMutation({
    mutationFn: (fd: FormData) => guideSvc.create(Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Guide added'); inv() },
  })
  const updateMu = useMutation({
    mutationFn: ({ id, fd }: { id:string; fd:FormData }) =>
      guideSvc.update(id, Object.fromEntries(fd)),
    onSuccess: () => { toast.success('Guide updated'); inv() },
  })
  const deleteMu = useMutation({
    mutationFn: (id: string) => guideSvc.delete(id),
    onSuccess: () => { toast.success('Guide deleted'); inv(); setDeleting(null) },
    onError: () => toast.error('Failed'),
  })

  return (
    <div>
      <PageHeader
        title="Guides"
        subtitle={meta ? `${meta.total} total guides` : ''}
        action={<AddBtn onClick={() => setShowAdd(true)} label="Add Guide" />}
      />

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        <SearchBar value={search} onChange={v=>{setSearch(v);setPage(1)}}
          placeholder="Search guides…" />
      </div>

      {/* Table */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Guide','Languages','Rate','Rating','Status','Actions'].map(h => (
                <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11,
                  fontWeight:600, color:'var(--text3)', textTransform:'uppercase',
                  letterSpacing:'0.07em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({length:5}).map((_,i) => (
                <tr key={i}>{Array.from({length:6}).map((_,j) => (
                  <td key={j} style={{ padding:'12px 16px' }}>
                    <div className="skel" style={{ height:16, borderRadius:6 }} />
                  </td>
                ))}</tr>
              ))
            ) : items.length === 0 ? (
              <tr><td colSpan={6} style={{ padding:'48px', textAlign:'center',
                fontSize:14, color:'var(--text3)' }}>No guides found</td></tr>
            ) : items.map((g: any) => {
              const langs = parseLangs(g.languages)
              return (
                <tr key={g.id} className="adm-row"
                  style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:36, height:36, borderRadius:9,
                        overflow:'hidden', background:'var(--bg3)', flexShrink:0,
                        position:'relative' }}>
                        {g.photo
                          ? <Image src={imgUrl('guide',g.photo)!} alt={g.name}
                              fill style={{ objectFit:'cover' }} />
                          : <div style={{ width:'100%', height:'100%',
                              display:'flex', alignItems:'center', justifyContent:'center',
                              fontSize:16 }}>👤</div>
                        }
                      </div>
                      <div>
                        <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{g.name}</p>
                        <p style={{ fontSize:11, color:'var(--text3)' }}>
                          {g.years_of_experience}y exp
                        </p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:4, maxWidth:180 }}>
                      {langs.slice(0,3).map((l:string) => (
                        <span key={l} style={{
                          fontSize:10, padding:'2px 6px', borderRadius:5,
                          background:'var(--bg2)', color:'var(--text3)',
                          border:'1px solid var(--border)',
                        }}>{l}</span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--gold)' }}>
                      {g.daily_rate ? `$${g.daily_rate}` : '—'}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                      <Star size={12} fill="var(--gold)" color="var(--gold)" />
                      <span style={{ fontSize:13, fontWeight:600 }}>{g.rating.toFixed(1)}</span>
                    </div>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <StatusBadge active={g.is_active} />
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <EditBtn onClick={() => setEditing(g)} />
                      <DeleteBtn onClick={() => setDeleting(g)} />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Pager page={page} pages={meta?.total_pages||1} onPage={setPage} />

      {/* Add modal */}
      {showAdd && (
        <Modal title="Add New Guide" onClose={() => setShowAdd(false)}>
          <GuideForm
            onSave={async (fd) => { await createMu.mutateAsync(fd) }}
            onClose={() => setShowAdd(false)}
          />
        </Modal>
      )}

      {/* Edit modal */}
      {editing && (
        <Modal title="Edit Guide" onClose={() => setEditing(null)}>
          <GuideForm
            initial={editing}
            onSave={async (fd) => { await updateMu.mutateAsync({ id: editing.id, fd }) }}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}

      {/* Delete confirm */}
      {deleting && (
        <ConfirmDelete
          name={deleting.name}
          onConfirm={() => deleteMu.mutate(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  )
}
