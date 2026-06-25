'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { museums as museumSvc } from '@/lib/services'
import { imgUrl, api } from '@/lib/api'
import toast from 'react-hot-toast'
import Image from 'next/image'
import Link from 'next/link'
import { Modal, Field, Input, Textarea, ImageField, SubmitBtn, DeleteBtn, AddBtn } from '../../_components'
import { ArrowLeft, Image as ImgIcon, Archive } from 'lucide-react'

const TABS = ['Exhibits','Gallery','Reviews'] as const
type Tab = typeof TABS[number]

function ExhibitForm({ museumId, onSave, onClose }: {
  museumId: string; onSave: () => void; onClose: () => void
}) {
  const [title, setTitle]     = useState('')
  const [desc, setDesc]       = useState('')
  const [year, setYear]       = useState('')
  const [file, setFile]       = useState<File|null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true)
    try {
      const fd = new FormData()
      fd.append('title', title)
      if (desc) fd.append('description', desc)
      if (year) fd.append('year', year)
      if (file) fd.append('file', file)
      await api.post(`/museum/${museumId}/exhibit`, fd,
        { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Exhibit added')
      onSave(); onClose()
    } catch (ex: any) {
      toast.error(ex?.response?.data?.detail || 'Error')
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit}>
      <Field label="Title" required>
        <Input value={title} onChange={e=>setTitle(e.target.value)} required />
      </Field>
      <Field label="Year">
        <Input type="number" value={year} onChange={e=>setYear(e.target.value)}
          placeholder="e.g. 1850" />
      </Field>
      <Field label="Description">
        <Textarea rows={3} value={desc} onChange={e=>setDesc(e.target.value)} />
      </Field>
      <ImageField label="Exhibit Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label="Add Exhibit" />
    </form>
  )
}

function GalleryForm({ museumId, onSave, onClose }: {
  museumId: string; onSave: () => void; onClose: () => void
}) {
  const [caption, setCaption] = useState('')
  const [order, setOrder]     = useState('0')
  const [file, setFile]       = useState<File|null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) { toast.error('Please select an image'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      if (caption) fd.append('caption', caption)
      fd.append('order', order)
      await api.post(`/museum/${museumId}/gallery`, fd,
        { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Gallery image added')
      onSave(); onClose()
    } catch (ex: any) {
      toast.error(ex?.response?.data?.detail || 'Error')
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit}>
      <Field label="Caption">
        <Input value={caption} onChange={e=>setCaption(e.target.value)} />
      </Field>
      <Field label="Display Order">
        <Input type="number" min={0} value={order} onChange={e=>setOrder(e.target.value)} />
      </Field>
      <ImageField label="Gallery Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label="Upload Image" />
    </form>
  )
}

export default function MuseumDetailAdmin({ params }: { params: { id: string } }) {
  const qc = useQueryClient()
  const [tab, setTab] = useState<Tab>('Exhibits')
  const [showAddExhibit, setShowAddExhibit] = useState(false)
  const [showAddGallery, setShowAddGallery] = useState(false)

  const { data: museum } = useQuery({
    queryKey: ['museum', params.id],
    queryFn: () => museumSvc.get(params.id).then(r=>r.data),
  })
  const { data: exhibits, refetch: refetchEx } = useQuery({
    queryKey: ['museum-exhibits', params.id],
    queryFn: () => museumSvc.exhibits(params.id).then(r=>r.data),
    enabled: tab === 'Exhibits',
  })
  const { data: gallery, refetch: refetchGal } = useQuery({
    queryKey: ['museum-gallery', params.id],
    queryFn: () => museumSvc.gallery(params.id).then(r=>r.data),
    enabled: tab === 'Gallery',
  })
  const { data: reviews } = useQuery({
    queryKey: ['museum-reviews', params.id],
    queryFn: () => museumSvc.reviews(params.id).then(r=>r.data),
    enabled: tab === 'Reviews',
  })

  const deleteExhibitMu = useMutation({
    mutationFn: (id: string) => api.delete(`/museum/exhibit/${id}`),
    onSuccess: () => { toast.success('Exhibit deleted'); refetchEx() },
  })
  const deleteGalleryMu = useMutation({
    mutationFn: (id: string) => api.delete(`/museum/gallery/${id}`),
    onSuccess: () => { toast.success('Image deleted'); refetchGal() },
  })

  const exhibitList: any[] = Array.isArray(exhibits) ? exhibits : []
  const galleryList: any[] = Array.isArray(gallery)  ? gallery  : []
  const reviewList:  any[] = Array.isArray(reviews)  ? reviews  : []

  return (
    <div>
      <Link href="/admin/museums" style={{
        display:'inline-flex', alignItems:'center', gap:6,
        color:'var(--text3)', textDecoration:'none', fontSize:13, marginBottom:20,
        transition:'color .15s',
      }}>
        <ArrowLeft size={14} /> Back to Museums
      </Link>

      {museum && (
        <div style={{
          background:'var(--surface)', border:'1px solid var(--border)',
          borderRadius:16, padding:20, marginBottom:24,
          display:'flex', alignItems:'center', gap:16,
        }}>
          <div style={{ width:64, height:64, borderRadius:12, overflow:'hidden',
            background:'var(--bg3)', flexShrink:0, position:'relative' }}>
            {museum.image
              ? <Image src={imgUrl('museum', museum.image)!} alt={museum.name}
                  fill style={{ objectFit:'cover' }} />
              : <div style={{ width:'100%', height:'100%', display:'flex',
                  alignItems:'center', justifyContent:'center', fontSize:28 }}>🏛</div>
            }
          </div>
          <div>
            <h1 style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:600,
              color:'var(--text)', marginBottom:2 }}>{museum.name}</h1>
            <p style={{ fontSize:13, color:'var(--text3)' }}>{museum.address}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid var(--border)', marginBottom:20 }}>
        {TABS.map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{
            padding:'10px 20px', fontSize:13, fontWeight:500,
            fontFamily:'var(--font-body)', cursor:'pointer', border:'none',
            background:'transparent', transition:'all .15s',
            color:tab===t?'var(--gold)':'var(--text3)',
            borderBottom:`2px solid ${tab===t?'var(--gold)':'transparent'}`,
            marginBottom:-1,
          }}>{t}</button>
        ))}
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', paddingBottom:8 }}>
          {tab==='Exhibits' && (
            <AddBtn onClick={()=>setShowAddExhibit(true)} label="Add Exhibit" />
          )}
          {tab==='Gallery' && (
            <AddBtn onClick={()=>setShowAddGallery(true)} label="Add Image" />
          )}
        </div>
      </div>

      {/* Exhibits */}
      {tab==='Exhibits' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:14 }}>
          {exhibitList.length===0
            ? <p style={{ fontSize:14, color:'var(--text3)', gridColumn:'1/-1',
                textAlign:'center', padding:'40px 0' }}>No exhibits yet</p>
            : exhibitList.map((ex: any) => (
              <div key={ex.id} style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:14, overflow:'hidden',
              }}>
                <div style={{ position:'relative', height:140 }}>
                  {ex.image
                    ? <Image src={imgUrl('exhibit',ex.image)!} alt={ex.title}
                        fill style={{ objectFit:'cover' }} />
                    : <div style={{ height:'100%', background:'var(--bg3)',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:32 }}>🏺</div>
                  }
                </div>
                <div style={{ padding:12 }}>
                  <p style={{ fontSize:13, fontWeight:600, color:'var(--text)',
                    marginBottom:2 }}>{ex.title}</p>
                  {ex.year && (
                    <p style={{ fontSize:11, color:'var(--text3)' }}>Year: {ex.year}</p>
                  )}
                  <div style={{ marginTop:8 }}>
                    <DeleteBtn onClick={()=>deleteExhibitMu.mutate(ex.id)} />
                  </div>
                </div>
              </div>
          ))}
        </div>
      )}

      {/* Gallery */}
      {tab==='Gallery' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:12 }}>
          {galleryList.length===0
            ? <p style={{ fontSize:14, color:'var(--text3)', gridColumn:'1/-1',
                textAlign:'center', padding:'40px 0' }}>No gallery images yet</p>
            : galleryList.map((g: any) => (
              <div key={g.id} style={{
                position:'relative', borderRadius:12, overflow:'hidden',
                border:'1px solid var(--border)',
              }}>
                <div style={{ position:'relative', height:130 }}>
                  <Image src={imgUrl('gallery',g.image_url)!} alt={g.caption||''}
                    fill style={{ objectFit:'cover' }} />
                </div>
                {g.caption && (
                  <div style={{ padding:'6px 10px', fontSize:11, color:'var(--text2)' }}>
                    {g.caption}
                  </div>
                )}
                <button onClick={()=>deleteGalleryMu.mutate(g.id)} style={{
                  position:'absolute', top:6, right:6,
                  width:24, height:24, borderRadius:6,
                  background:'rgba(192,57,43,.85)', border:'none', cursor:'pointer',
                  display:'flex', alignItems:'center', justifyContent:'center', color:'#fff',
                  fontSize:13,
                }}>×</button>
              </div>
          ))}
        </div>
      )}

      {/* Reviews */}
      {tab==='Reviews' && (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {reviewList.length===0
            ? <p style={{ fontSize:14, color:'var(--text3)', textAlign:'center', padding:'40px 0' }}>
                No reviews yet
              </p>
            : reviewList.map((r: any) => (
              <div key={r.id} style={{
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:14, padding:'14px 16px',
              }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
                  marginBottom:6 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    {Array.from({length:5}).map((_,i)=>(
                      <span key={i} style={{ color:i<r.rating?'var(--gold)':'var(--border2)', fontSize:13 }}>★</span>
                    ))}
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>
                      {r.rating}/5
                    </span>
                  </div>
                  <span style={{ fontSize:11, fontFamily:'var(--font-mono)',
                    color:'var(--text3)' }}>#{r.user_id.slice(0,8)}</span>
                </div>
                {r.comment && (
                  <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>{r.comment}</p>
                )}
              </div>
          ))}
        </div>
      )}

      {showAddExhibit && (
        <Modal title="Add Exhibit" onClose={()=>setShowAddExhibit(false)}>
          <ExhibitForm museumId={params.id}
            onSave={refetchEx} onClose={()=>setShowAddExhibit(false)} />
        </Modal>
      )}
      {showAddGallery && (
        <Modal title="Add Gallery Image" onClose={()=>setShowAddGallery(false)}>
          <GalleryForm museumId={params.id}
            onSave={refetchGal} onClose={()=>setShowAddGallery(false)} />
        </Modal>
      )}
    </div>
  )
}
