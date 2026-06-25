'use client'
import { useState } from 'react'
import { X, Upload, Loader2, Trash2, Edit3, Plus, RotateCcw, Search, ChevronLeft, ChevronRight } from 'lucide-react'

/* ── Modal ─────────────────────────────────────────────── */
export function Modal({ title, onClose, children }: {
  title: string; onClose: () => void; children: React.ReactNode
}) {
  return (
    <>
      <div style={{
        position:'fixed', inset:0, background:'rgba(0,0,0,.5)',
        zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', padding:20,
      }} onClick={onClose}>
        <div style={{
          background:'var(--surface)', borderRadius:20, width:'100%', maxWidth:540,
          maxHeight:'90vh', overflow:'auto',
          border:'1px solid var(--border)',
          boxShadow:'0 24px 64px rgba(0,0,0,.25)',
        }} onClick={e => e.stopPropagation()}>
          <div style={{
            display:'flex', justifyContent:'space-between', alignItems:'center',
            padding:'18px 24px', borderBottom:'1px solid var(--border)',
            position:'sticky', top:0, background:'var(--surface)', zIndex:1,
          }}>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:20, fontWeight:600,
              color:'var(--text)' }}>{title}</h2>
            <button onClick={onClose} style={{
              width:30, height:30, borderRadius:8, background:'var(--bg2)',
              border:'1px solid var(--border)', cursor:'pointer',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <X size={14} color="var(--text3)" />
            </button>
          </div>
          <div style={{ padding:'20px 24px 24px' }}>{children}</div>
        </div>
      </div>
    </>
  )
}

/* ── Form field ────────────────────────────────────────── */
export function Field({ label, children, required }: {
  label: string; children: React.ReactNode; required?: boolean
}) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{
        fontSize:12, fontWeight:500, color:'var(--text2)',
        display:'block', marginBottom:5,
      }}>
        {label}{required && <span style={{ color:'var(--red)', marginLeft:2 }}>*</span>}
      </label>
      {children}
    </div>
  )
}

/* ── Text input ────────────────────────────────────────── */
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input {...props} className="inp"
      style={{ fontSize:13, ...(props.style || {}) }} />
  )
}

/* ── Textarea ──────────────────────────────────────────── */
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea {...props} className="inp"
      style={{ resize:'none', fontSize:13, ...(props.style || {}) }} />
  )
}

/* ── Select ────────────────────────────────────────────── */
export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className="inp" style={{ fontSize:13, cursor:'pointer' }}>
      {children}
    </select>
  )
}

/* ── File upload field ─────────────────────────────────── */
export function ImageField({ label, value, onChange }: {
  label: string; value: File | null; onChange: (f: File | null) => void
}) {
  return (
    <Field label={label}>
      <label style={{
        display:'flex', alignItems:'center', gap:10, padding:'10px 14px',
        border:'1px dashed var(--border2)', borderRadius:11, cursor:'pointer',
        background:'var(--bg2)', transition:'border-color .15s',
      }}>
        <Upload size={15} color="var(--text3)" />
        <span style={{ fontSize:13, color: value ? 'var(--text)' : 'var(--text3)' }}>
          {value ? value.name : 'Choose image (jpg/png/webp, max 5MB)'}
        </span>
        <input type="file" accept="image/*" style={{ display:'none' }}
          onChange={e => onChange(e.target.files?.[0] || null)} />
        {value && (
          <button type="button" onClick={e => { e.preventDefault(); onChange(null) }}
            style={{ marginLeft:'auto', background:'none', border:'none',
              cursor:'pointer', color:'var(--text3)' }}>
            <X size={13} />
          </button>
        )}
      </label>
    </Field>
  )
}

/* ── Form grid ─────────────────────────────────────────── */
export function FormGrid({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>
      {children}
    </div>
  )
}

/* ── Submit button ─────────────────────────────────────── */
export function SubmitBtn({ loading, label = 'Save' }: { loading?: boolean; label?: string }) {
  return (
    <button type="submit" disabled={loading}
      style={{
        width:'100%', padding:'12px', fontSize:14, fontWeight:600,
        borderRadius:12, border:'none', cursor:'pointer',
        background:'var(--gold)', color:'#000',
        display:'flex', alignItems:'center', justifyContent:'center', gap:8,
        opacity: loading ? 0.7 : 1, fontFamily:'var(--font-body)',
        marginTop:4,
      }}>
      {loading ? <Loader2 size={15} style={{ animation:'spin 1s linear infinite' }} /> : label}
    </button>
  )
}

/* ── Action buttons ────────────────────────────────────── */
export function EditBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{
        padding:'5px 10px', borderRadius:7, fontSize:11, fontWeight:600,
        cursor:'pointer', border:'1px solid rgba(59,130,246,.3)',
        background:'rgba(59,130,246,.1)', color:'#3B82F6',
        display:'flex', alignItems:'center', gap:4,
        fontFamily:'var(--font-body)',
      }}>
      <Edit3 size={10} /> Edit
    </button>
  )
}

export function DeleteBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{
        padding:'5px 10px', borderRadius:7, fontSize:11, fontWeight:600,
        cursor:'pointer', border:'1px solid rgba(192,57,43,.3)',
        background:'rgba(192,57,43,.1)', color:'var(--red)',
        display:'flex', alignItems:'center', gap:4,
        fontFamily:'var(--font-body)',
      }}>
      <Trash2 size={10} /> Delete
    </button>
  )
}

export function RestoreBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{
        padding:'5px 10px', borderRadius:7, fontSize:11, fontWeight:600,
        cursor:'pointer', border:'1px solid rgba(39,98,58,.3)',
        background:'rgba(39,98,58,.1)', color:'var(--green)',
        display:'flex', alignItems:'center', gap:4,
        fontFamily:'var(--font-body)',
      }}>
      <RotateCcw size={10} /> Restore
    </button>
  )
}

export function AddBtn({ onClick, label = 'Add New' }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick}
      style={{
        padding:'9px 18px', borderRadius:11, fontSize:13, fontWeight:600,
        cursor:'pointer', border:'none', background:'var(--gold)', color:'#000',
        display:'flex', alignItems:'center', gap:6, fontFamily:'var(--font-body)',
      }}>
      <Plus size={14} /> {label}
    </button>
  )
}

/* ── Page header ───────────────────────────────────────── */
export function PageHeader({ title, subtitle, action }: {
  title: string; subtitle?: string; action?: React.ReactNode
}) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between',
      alignItems:'flex-start', marginBottom:24, flexWrap:'wrap', gap:12 }}>
      <div>
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:26, fontWeight:600,
          color:'var(--text)', marginBottom:2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize:13, color:'var(--text3)' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/* ── Search bar ────────────────────────────────────────── */
export function SearchBar({ value, onChange, placeholder }: {
  value: string; onChange: (v: string) => void; placeholder?: string
}) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:8, flex:'1 1 220px',
      background:'var(--bg2)', border:'1px solid var(--border)',
      borderRadius:10, padding:'0 12px',
    }}>
      <Search size={14} color="var(--text3)" />
      <input value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder || 'Search…'}
        style={{ flex:1, background:'transparent', border:'none', outline:'none',
          fontSize:13, color:'var(--text)', padding:'9px 0',
          fontFamily:'var(--font-body)' }} />
    </div>
  )
}

/* ── Confirm delete dialog ─────────────────────────────── */
export function ConfirmDelete({ name, onConfirm, onCancel }: {
  name: string; onConfirm: () => void; onCancel: () => void
}) {
  return (
    <Modal title="Confirm Delete" onClose={onCancel}>
      <p style={{ fontSize:14, color:'var(--text2)', marginBottom:20, lineHeight:1.6 }}>
        Are you sure you want to delete <strong style={{ color:'var(--text)' }}>{name}</strong>?
        This action cannot be undone.
      </p>
      <div style={{ display:'flex', gap:10 }}>
        <button onClick={onCancel}
          style={{ flex:1, padding:'10px', borderRadius:10, fontSize:13,
            cursor:'pointer', background:'var(--bg2)', border:'1px solid var(--border)',
            color:'var(--text)', fontFamily:'var(--font-body)' }}>
          Cancel
        </button>
        <button onClick={onConfirm}
          style={{ flex:1, padding:'10px', borderRadius:10, fontSize:13, fontWeight:600,
            cursor:'pointer', background:'var(--red)', border:'none',
            color:'#fff', fontFamily:'var(--font-body)' }}>
          Delete
        </button>
      </div>
    </Modal>
  )
}

/* ── Status badge ──────────────────────────────────────── */
export function StatusBadge({ active }: { active: boolean }) {
  return (
    <span style={{
      fontSize:11, fontWeight:600, padding:'3px 9px', borderRadius:6,
      background: active ? 'rgba(39,98,58,.12)' : 'rgba(192,57,43,.12)',
      color: active ? 'var(--green)' : 'var(--red)',
    }}>{active ? 'Active' : 'Inactive'}</span>
  )
}

/* ── Pagination ────────────────────────────────────────── */
export function Pager({ page, pages, onPage }: {
  page: number; pages: number; onPage: (p: number) => void
}) {
  if (pages <= 1) return null
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:7, marginTop:20 }}>
      <button onClick={() => onPage(Math.max(1,page-1))} disabled={page===1}
        style={{ padding:'7px 10px', borderRadius:9, border:'1px solid var(--border)',
          background:'transparent', cursor:'pointer', opacity:page===1?.4:1,
          display:'flex', alignItems:'center' }}>
        <ChevronLeft size={14} />
      </button>
      {Array.from({length:Math.min(pages,7)},(_,i)=>i+1).map(p=>(
        <button key={p} onClick={()=>onPage(p)}
          style={{
            width:33, height:33, borderRadius:9, border:'1px solid',
            borderColor:p===page?'var(--gold)':'var(--border)',
            background:p===page?'var(--gold)':'transparent',
            color:p===page?'#000':'var(--text2)',
            fontSize:13, cursor:'pointer', fontFamily:'var(--font-body)',
          }}>{p}</button>
      ))}
      <button onClick={() => onPage(Math.min(pages,page+1))} disabled={page===pages}
        style={{ padding:'7px 10px', borderRadius:9, border:'1px solid var(--border)',
          background:'transparent', cursor:'pointer', opacity:page===pages?.4:1,
          display:'flex', alignItems:'center' }}>
        <ChevronRight size={14} />
      </button>
    </div>
  )
}
