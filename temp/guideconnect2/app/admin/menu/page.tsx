'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { menuCatalog as catalogSvc, menuItems as itemsSvc, restaurants as restSvc } from '@/lib/services'
import { imgUrl, api } from '@/lib/api'
import { money } from '@/lib/utils'
import toast from 'react-hot-toast'
import Image from 'next/image'
import {
  Modal, Field, Input, Textarea, Select, ImageField,
  SubmitBtn, EditBtn, DeleteBtn, AddBtn, PageHeader,
  SearchBar, ConfirmDelete, StatusBadge, Pager,
} from '../_components'

const CATS = ['appetizer','main_course','dessert','drink','soup','bread','grill']

const CAT_COLOR: Record<string,string> = {
  appetizer:'#F59E0B', main_course:'#10B981', dessert:'#EC4899',
  drink:'#3B82F6', soup:'#EF4444', bread:'#8B5CF6', grill:'#F97316',
}

/* ── Catalog Form ─────────────────────────────────────── */
function CatalogForm({ initial, onSave, onClose }: {
  initial?: any; onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    name:             initial?.name || '',
    description:      initial?.description || '',
    price:            initial?.price || '',
    discount_price:   initial?.discount_price || '',
    category:         initial?.category || 'main_course',
    preparation_time: initial?.preparation_time || '',
    calories:         initial?.calories || '',
    ingredients:      Array.isArray(initial?.ingredients)
                        ? initial.ingredients.join(', ')
                        : (initial?.ingredients || ''),
    is_vegetarian:    initial?.is_vegetarian ?? false,
    is_spicy:         initial?.is_spicy ?? false,
  })
  const [file, setFile] = useState<File|null>(null)
  const [loading, setLoading] = useState(false)
  const set = (k:string, v:any) => setForm(f=>({...f,[k]:v}))

  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); setLoading(true)
    try {
      const fd = new FormData()
      const ingArr = form.ingredients
        ? JSON.stringify(form.ingredients.split(',').map((s:string)=>s.trim()).filter(Boolean))
        : '[]'
      Object.entries(form).forEach(([k,v])=>{
        if (k==='ingredients') return
        if (v!==''&&v!==null) fd.append(k,String(v))
      })
      fd.append('ingredients', ingArr)
      if (file) fd.append('file',file)
      await onSave(fd); onClose()
    } catch (ex:any) { toast.error(ex?.response?.data?.detail||'Error') }
    finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
        <div style={{ paddingRight:8 }}>
          <Field label="Name" required>
            <Input value={form.name} onChange={e=>set('name',e.target.value)} required />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Category">
            <Select value={form.category} onChange={e=>set('category',e.target.value)}>
              {CATS.map(c=><option key={c} value={c}>{c.replace('_',' ')}</option>)}
            </Select>
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Price ($)" required>
            <Input type="number" min={0} step="0.01" value={form.price}
              onChange={e=>set('price',e.target.value)} required />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Discount Price ($)">
            <Input type="number" min={0} step="0.01" value={form.discount_price}
              onChange={e=>set('discount_price',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Prep Time (min)">
            <Input type="number" min={1} value={form.preparation_time}
              onChange={e=>set('preparation_time',e.target.value)} />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Calories">
            <Input type="number" min={0} value={form.calories}
              onChange={e=>set('calories',e.target.value)} />
          </Field>
        </div>
      </div>

      <Field label="Description">
        <Textarea rows={2} value={form.description}
          onChange={e=>set('description',e.target.value)} />
      </Field>

      <Field label="Ingredients (comma separated)">
        <Input value={form.ingredients} onChange={e=>set('ingredients',e.target.value)}
          placeholder="Tomato, Cheese, Basil" />
      </Field>

      <div style={{ display:'flex', gap:20, marginBottom:14 }}>
        <label style={{ display:'flex', alignItems:'center', gap:8,
          fontSize:13, color:'var(--text2)', cursor:'pointer' }}>
          <input type="checkbox" checked={form.is_vegetarian}
            onChange={e=>set('is_vegetarian',e.target.checked)}
            style={{ accentColor:'var(--gold)', width:15, height:15 }} />
          🌱 Vegetarian
        </label>
        <label style={{ display:'flex', alignItems:'center', gap:8,
          fontSize:13, color:'var(--text2)', cursor:'pointer' }}>
          <input type="checkbox" checked={form.is_spicy}
            onChange={e=>set('is_spicy',e.target.checked)}
            style={{ accentColor:'var(--gold)', width:15, height:15 }} />
          🌶️ Spicy
        </label>
      </div>

      <ImageField label="Food Image" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label={initial?'Update Item':'Add to Catalog'} />
    </form>
  )
}

/* ── Menu Item Form (link catalog → restaurant) ───────── */
function MenuItemForm({ onSave, onClose }: {
  onSave: (fd: FormData) => Promise<void>; onClose: () => void
}) {
  const [form, setForm] = useState({
    catalog_id:    '',
    restaurant_id: '',
    custom_name:   '',
    custom_price:  '',
    is_available:  true,
    status:        'available',
  })
  const [file, setFile] = useState<File|null>(null)
  const [loading, setLoading] = useState(false)
  const set = (k:string, v:any) => setForm(f=>({...f,[k]:v}))

  const { data: catalogData } = useQuery({
    queryKey: ['catalog-all'],
    queryFn: () => catalogSvc.list({ limit:100 }).then(r=>r.data),
  })
  const { data: restData } = useQuery({
    queryKey: ['rests-all'],
    queryFn: () => restSvc.list({ limit:100 }).then(r=>r.data),
  })
  const catalogs:any[] = catalogData?.data || []
  const rests:any[] = restData?.data || []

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
      <Field label="Menu Catalog Item" required>
        <Select value={form.catalog_id} onChange={e=>set('catalog_id',e.target.value)} required>
          <option value="">— Select item from catalog —</option>
          {catalogs.map((c:any)=>(
            <option key={c.id} value={c.id}>{c.name} (${c.price})</option>
          ))}
        </Select>
      </Field>
      <Field label="Restaurant" required>
        <Select value={form.restaurant_id} onChange={e=>set('restaurant_id',e.target.value)} required>
          <option value="">— Select restaurant —</option>
          {rests.map((r:any)=>(
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </Select>
      </Field>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
        <div style={{ paddingRight:8 }}>
          <Field label="Custom Name (optional)">
            <Input value={form.custom_name} onChange={e=>set('custom_name',e.target.value)}
              placeholder="Override catalog name" />
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Custom Price ($)">
            <Input type="number" min={0} step="0.01" value={form.custom_price}
              onChange={e=>set('custom_price',e.target.value)}
              placeholder="Override catalog price" />
          </Field>
        </div>
        <div style={{ paddingRight:8 }}>
          <Field label="Available">
            <Select value={String(form.is_available)} onChange={e=>set('is_available',e.target.value==='true')}>
              <option value="true">Yes</option><option value="false">No</option>
            </Select>
          </Field>
        </div>
        <div style={{ paddingLeft:8 }}>
          <Field label="Status">
            <Select value={form.status} onChange={e=>set('status',e.target.value)}>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
              <option value="seasonal">Seasonal</option>
            </Select>
          </Field>
        </div>
      </div>
      <ImageField label="Custom Image (optional)" value={file} onChange={setFile} />
      <SubmitBtn loading={loading} label="Add to Restaurant Menu" />
    </form>
  )
}

/* ── Main page ────────────────────────────────────────── */
export default function AdminMenu() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'catalog'|'items'>('catalog')

  // Catalog state
  const [catPage, setCatPage] = useState(1)
  const [catSearch, setCatSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [showAddCat, setShowAddCat] = useState(false)
  const [editingCat, setEditingCat] = useState<any>(null)
  const [deletingCat, setDeletingCat] = useState<any>(null)

  // Items state
  const [itemPage, setItemPage] = useState(1)
  const [showAddItem, setShowAddItem] = useState(false)
  const [deletingItem, setDeletingItem] = useState<any>(null)

  // Catalog query
  const { data: catData, isLoading: catLoad } = useQuery({
    queryKey: ['admin-catalog', catPage, catSearch, catFilter],
    queryFn: () => catalogSvc.list({
      page: catPage, limit:10,
      ...(catSearch && { search: catSearch }),
      ...(catFilter && { category: catFilter }),
    }).then(r=>r.data),
    enabled: tab==='catalog',
  })

  // Items query
  const { data: itemsData, isLoading: itemsLoad } = useQuery({
    queryKey: ['admin-menu-items', itemPage],
    queryFn: () => itemsSvc.list({ page: itemPage, limit:10 }).then(r=>r.data),
    enabled: tab==='items',
  })

  const catItems:any[] = catData?.data || []
  const catMeta = catData?.meta
  const menuItems:any[] = itemsData?.data || []
  const itemsMeta = itemsData?.meta

  const invCat  = () => qc.invalidateQueries({ queryKey:['admin-catalog'] })
  const invItems= () => qc.invalidateQueries({ queryKey:['admin-menu-items'] })

  // Catalog mutations
  const createCatMu = useMutation({
    mutationFn: (fd:FormData) => api.post('/menu-catalog/', fd, { headers:{'Content-Type':'multipart/form-data'} }),
    onSuccess: () => { toast.success('Added to catalog'); invCat() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const updateCatMu = useMutation({
    mutationFn: ({ id,fd }:{id:string;fd:FormData}) =>
      api.patch(`/menu-catalog/${id}`, fd, { headers:{'Content-Type':'multipart/form-data'} }),
    onSuccess: () => { toast.success('Updated'); invCat() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const deleteCatMu = useMutation({
    mutationFn: (id:string) => api.delete(`/menu-catalog/${id}`),
    onSuccess: () => { toast.success('Deleted'); invCat(); setDeletingCat(null) },
  })

  // Menu item mutations
  const createItemMu = useMutation({
    mutationFn: (fd:FormData) => api.post('/menu-item/', fd, { headers:{'Content-Type':'multipart/form-data'} }),
    onSuccess: () => { toast.success('Added to menu'); invItems() },
    onError: (e:any) => toast.error(e?.response?.data?.detail||'Failed'),
  })
  const deleteItemMu = useMutation({
    mutationFn: (id:string) => api.delete(`/menu-item/${id}`),
    onSuccess: () => { toast.success('Removed'); invItems(); setDeletingItem(null) },
  })

  return (
    <div>
      <PageHeader title="Menu Management"
        subtitle="Manage the global food catalog and restaurant menu items"
        action={
          <AddBtn
            onClick={() => tab==='catalog' ? setShowAddCat(true) : setShowAddItem(true)}
            label={tab==='catalog' ? 'Add to Catalog' : 'Add Menu Item'}
          />
        }
      />

      {/* Tabs */}
      <div style={{
        display:'flex', borderBottom:'1px solid var(--border)',
        marginBottom:20, gap:0,
      }}>
        {(['catalog','items'] as const).map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{
            padding:'10px 20px', fontSize:13, fontWeight:500,
            fontFamily:'var(--font-body)', cursor:'pointer', border:'none',
            background:'transparent', transition:'all .15s',
            color:tab===t?'var(--gold)':'var(--text3)',
            borderBottom:`2px solid ${tab===t?'var(--gold)':'transparent'}`,
            marginBottom:-1,
            textTransform:'capitalize',
          }}>
            {t==='catalog' ? '📚 Global Catalog' : '🍴 Restaurant Menu Items'}
          </button>
        ))}
      </div>

      {/* ── CATALOG TAB ─────────────────────────────── */}
      {tab==='catalog' && (
        <>
          <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
            <SearchBar value={catSearch}
              onChange={v=>{setCatSearch(v);setCatPage(1)}}
              placeholder="Search catalog…" />
            <select value={catFilter} onChange={e=>{setCatFilter(e.target.value);setCatPage(1)}}
              style={{ padding:'8px 12px', border:'1px solid var(--border)', borderRadius:10,
                background:'var(--bg2)', color:'var(--text)', fontSize:13,
                fontFamily:'var(--font-body)', outline:'none', cursor:'pointer' }}>
              <option value="">All categories</option>
              {CATS.map(c=><option key={c} value={c}>{c.replace('_',' ')}</option>)}
            </select>
          </div>

          <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:16, overflow:'hidden' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid var(--border)' }}>
                  {['Item','Category','Price','Flags','Actions'].map(h=>(
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11,
                      fontWeight:600, color:'var(--text3)', textTransform:'uppercase',
                      letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {catLoad ? Array.from({length:5}).map((_,i)=>(
                  <tr key={i}>{Array.from({length:5}).map((_,j)=>(
                    <td key={j} style={{ padding:'12px 16px' }}>
                      <div className="skel" style={{ height:16, borderRadius:6 }} />
                    </td>
                  ))}</tr>
                )) : catItems.length===0 ? (
                  <tr><td colSpan={5} style={{ padding:'48px', textAlign:'center',
                    fontSize:14, color:'var(--text3)' }}>Catalog is empty</td></tr>
                ) : catItems.map((c:any)=>(
                  <tr key={c.id} className="adm-row"
                    style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:40, height:40, borderRadius:9, overflow:'hidden',
                          background:'var(--bg3)', flexShrink:0, position:'relative' }}>
                          {c.image
                            ? <Image src={imgUrl('menu-catalog',c.image)!} alt={c.name}
                                fill style={{ objectFit:'cover' }} />
                            : <div style={{ width:'100%', height:'100%', display:'flex',
                                alignItems:'center', justifyContent:'center', fontSize:18 }}>🍽</div>
                          }
                        </div>
                        <div>
                          <p style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{c.name}</p>
                          {c.preparation_time && (
                            <p style={{ fontSize:11, color:'var(--text3)' }}>⏱ {c.preparation_time} min</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{
                        fontSize:11, fontWeight:600, padding:'3px 9px', borderRadius:6,
                        background:`${CAT_COLOR[c.category]||'#6B7280'}18`,
                        color:CAT_COLOR[c.category]||'#6B7280',
                        textTransform:'capitalize',
                      }}>{c.category?.replace('_',' ')}</span>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <div>
                        <span style={{ fontSize:13, fontWeight:700, color:'var(--gold)' }}>
                          {money(c.price)}
                        </span>
                        {c.discount_price && (
                          <span style={{ fontSize:11, color:'var(--text3)',
                            textDecoration:'line-through', marginLeft:6 }}>
                            {money(c.discount_price)}
                          </span>
                        )}
                      </div>
                      {c.calories && (
                        <span style={{ fontSize:11, color:'var(--text3)' }}>{c.calories} cal</span>
                      )}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:5 }}>
                        {c.is_vegetarian && (
                          <span title="Vegetarian" style={{ fontSize:14 }}>🌱</span>
                        )}
                        {c.is_spicy && (
                          <span title="Spicy" style={{ fontSize:14 }}>🌶️</span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <EditBtn onClick={()=>setEditingCat(c)} />
                        <DeleteBtn onClick={()=>setDeletingCat(c)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={catPage} pages={catMeta?.total_pages||1} onPage={setCatPage} />
        </>
      )}

      {/* ── MENU ITEMS TAB ───────────────────────────── */}
      {tab==='items' && (
        <>
          <p style={{ fontSize:13, color:'var(--text3)', marginBottom:16 }}>
            Restaurant menu items link catalog dishes to specific restaurants.
          </p>
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:16, overflow:'hidden' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid var(--border)' }}>
                  {['Catalog Item','Restaurant','Custom Price','Status','Available','Actions'].map(h=>(
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11,
                      fontWeight:600, color:'var(--text3)', textTransform:'uppercase',
                      letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {itemsLoad ? Array.from({length:5}).map((_,i)=>(
                  <tr key={i}>{Array.from({length:6}).map((_,j)=>(
                    <td key={j} style={{ padding:'12px 16px' }}>
                      <div className="skel" style={{ height:16, borderRadius:6 }} />
                    </td>
                  ))}</tr>
                )) : menuItems.length===0 ? (
                  <tr><td colSpan={6} style={{ padding:'48px', textAlign:'center',
                    fontSize:14, color:'var(--text3)' }}>
                    No menu items yet. Add catalog items to restaurants.
                  </td></tr>
                ) : menuItems.map((item:any)=>(
                  <tr key={item.id} className="adm-row"
                    style={{ borderBottom:'1px solid var(--border)', transition:'background .12s' }}>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div style={{ width:34, height:34, borderRadius:8, overflow:'hidden',
                          background:'var(--bg3)', flexShrink:0, position:'relative' }}>
                          {item.custom_image
                            ? <Image src={imgUrl('menu-catalog',item.custom_image)!} alt=""
                                fill style={{ objectFit:'cover' }} />
                            : <div style={{ width:'100%', height:'100%', display:'flex',
                                alignItems:'center', justifyContent:'center', fontSize:14 }}>🍽</div>
                          }
                        </div>
                        <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>
                          {item.custom_name || item.catalog_id?.slice(0,8)+'…'}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{ fontSize:12, color:'var(--text2)' }}>
                        {item.restaurant_id?.slice(0,8)}…
                      </span>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{ fontSize:13, fontWeight:600, color:'var(--gold)' }}>
                        {item.custom_price ? money(item.custom_price) : '—'}
                      </span>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{
                        fontSize:11, fontWeight:600, padding:'3px 9px', borderRadius:6,
                        background: item.status==='available'
                          ? 'rgba(39,98,58,.12)' : item.status==='seasonal'
                          ? 'rgba(245,158,11,.12)' : 'rgba(192,57,43,.12)',
                        color: item.status==='available'
                          ? 'var(--green)' : item.status==='seasonal'
                          ? '#B45309' : 'var(--red)',
                        textTransform:'capitalize',
                      }}>{item.status}</span>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <StatusBadge active={item.is_available} />
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <DeleteBtn onClick={()=>setDeletingItem(item)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={itemPage} pages={itemsMeta?.total_pages||1} onPage={setItemPage} />
        </>
      )}

      {/* Catalog modals */}
      {showAddCat && (
        <Modal title="Add to Catalog" onClose={()=>setShowAddCat(false)}>
          <CatalogForm
            onSave={async fd=>{await createCatMu.mutateAsync(fd)}}
            onClose={()=>setShowAddCat(false)} />
        </Modal>
      )}
      {editingCat && (
        <Modal title="Edit Catalog Item" onClose={()=>setEditingCat(null)}>
          <CatalogForm initial={editingCat}
            onSave={async fd=>{await updateCatMu.mutateAsync({id:editingCat.id,fd})}}
            onClose={()=>setEditingCat(null)} />
        </Modal>
      )}
      {deletingCat && (
        <ConfirmDelete name={deletingCat.name}
          onConfirm={()=>deleteCatMu.mutate(deletingCat.id)}
          onCancel={()=>setDeletingCat(null)} />
      )}

      {/* Menu item modals */}
      {showAddItem && (
        <Modal title="Add Item to Restaurant Menu" onClose={()=>setShowAddItem(false)}>
          <MenuItemForm
            onSave={async fd=>{await createItemMu.mutateAsync(fd)}}
            onClose={()=>setShowAddItem(false)} />
        </Modal>
      )}
      {deletingItem && (
        <ConfirmDelete name="this menu item"
          onConfirm={()=>deleteItemMu.mutate(deletingItem.id)}
          onCancel={()=>setDeletingItem(null)} />
      )}
    </div>
  )
}
