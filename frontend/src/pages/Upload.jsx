import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { ArrowDown, ArrowUp, Eye, GripVertical, ImagePlus, Image as ImageIcon, Lock, Globe, Star, Trash2, X, Loader2, Shuffle, FileQuestion } from 'lucide-react'
import Img from '../components/common/Img'
import Modal from '../components/common/Modal'
import EmptyState from '../components/common/EmptyState'
import SkillPicker from '../components/user/SkillPicker'
import { createProject, selectProjectBySlug, updateProject } from '../features/projects/projectsSlice'
import { pushToast } from '../features/ui/uiSlice'
import { ME_ID, selectCurrentUser } from '../features/auth/authSlice'
import { FIELDS, TOOLS } from '../data/fields'
import { ACCEPTED_IMAGES, MAX_FILE_MB, fileToDataUrl } from '../utils/image'
import { uid } from '../utils/format'

const MAX_IMAGES = 12

function PreviewModal({ data, me, onClose }) {
  return (
    <Modal title="Preview" onClose={onClose} size="lg">
      <div className="-mx-6 -mb-6 bg-neutral-50 dark:bg-neutral-950">
        <div className="flex items-center gap-3 px-6 py-4">
          <Img src={me.avatar} className="h-10 w-10 rounded-full object-cover" alt="" />
          <div>
            <h3 className="font-bold">{data.title || 'Untitled project'}</h3>
            <p className="text-sm text-ink-soft">{me.name} · {FIELDS.find((f) => f.slug === data.field)?.name || 'No field'}</p>
          </div>
        </div>
        {data.images.length === 0 && <p className="px-6 py-10 text-center text-sm text-ink-soft">No images yet.</p>}
        {data.images.map((im) => (
          <figure key={im.id}>
            <img src={im.url} alt={im.caption} className="block w-full" />
            {im.caption && <figcaption className="px-6 py-2 text-center text-sm text-ink-soft">{im.caption}</figcaption>}
          </figure>
        ))}
        {data.description && <p className="whitespace-pre-line px-6 py-8 text-center text-sm text-ink-soft">{data.description}</p>}
        {data.tags.length > 0 && <div className="flex flex-wrap justify-center gap-1.5 px-6 pb-8">{data.tags.map((t) => <span key={t} className="rounded-full border border-line px-2 py-0.5 text-xs">#{t}</span>)}</div>}
      </div>
    </Modal>
  )
}

export default function Upload() {
  const { slug } = useParams()
  const editing = useAppSelector(slug ? selectProjectBySlug(slug) : () => null)
  const me = useAppSelector(selectCurrentUser)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [title, setTitle] = useState(editing?.title || '')
  const [description, setDescription] = useState(editing?.description || '')
  const [field, setField] = useState(editing?.field || '')
  const [tags, setTags] = useState(editing?.tags || [])
  const [tools, setTools] = useState(editing?.tools || [])
  const [visibility, setVisibility] = useState(editing?.visibility || 'public')
  const [images, setImages] = useState(editing?.images?.map((i) => ({ ...i })) || [])
  const [coverId, setCoverId] = useState(() => editing?.images?.find((i) => i.url === editing.cover)?.id || editing?.images?.[0]?.id || null)
  const [errors, setErrors] = useState({})
  const [dragOver, setDragOver] = useState(false)
  const [dragIdx, setDragIdx] = useState(null)
  const [preview, setPreview] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!dirty) return
    const h = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  if (slug && (!editing || editing.ownerId !== ME_ID))
    return <EmptyState icon={FileQuestion} title="You can't edit this project" text="It doesn't exist or belongs to someone else." action={<Link to="/dashboard" className="btn-primary">Go to dashboard</Link>} />

  const touch = (fn) => (...a) => { setDirty(true); fn(...a) }
  const processing = images.some((i) => i.processing)

  const addFiles = async (fileList) => {
    const files = Array.from(fileList || [])
    const room = MAX_IMAGES - images.length
    if (room <= 0) return dispatch(pushToast({ type: 'error', message: `Up to ${MAX_IMAGES} images per project` }))
    const accepted = []
    for (const f of files.slice(0, room)) {
      if (!ACCEPTED_IMAGES.includes(f.type)) { dispatch(pushToast({ type: 'error', message: `${f.name}: unsupported file type` })); continue }
      if (f.size > MAX_FILE_MB * 1024 * 1024) { dispatch(pushToast({ type: 'error', message: `${f.name} is larger than ${MAX_FILE_MB}MB` })); continue }
      accepted.push({ id: uid('img'), url: URL.createObjectURL(f), caption: '', processing: true, file: f, name: f.name })
    }
    if (!accepted.length) return
    setDirty(true)
    setImages((prev) => [...prev, ...accepted])
    setCoverId((c) => c || accepted[0].id)
    setErrors((e) => ({ ...e, images: undefined }))
    // Convert to compact data URLs so drafts/published projects persist in LocalStorage
    for (const a of accepted) {
      try {
        const dataUrl = await fileToDataUrl(a.file)
        setImages((prev) => prev.map((x) => (x.id === a.id ? { id: x.id, url: dataUrl, caption: x.caption, previewUrl: a.url } : x)))
      } catch {
        setImages((prev) => prev.filter((x) => x.id !== a.id))
        dispatch(pushToast({ type: 'error', message: `Could not read ${a.name}` }))
      }
    }
  }

  const addSample = touch(() => {
    if (images.length >= MAX_IMAGES) return
    const id = uid('img')
    setImages((p) => [...p, { id, url: `https://picsum.photos/seed/${id}/1400/1000`, caption: '' }])
    setCoverId((c) => c || id)
    setErrors((e) => ({ ...e, images: undefined }))
  })

  const move = touch((from, to) => {
    if (to < 0 || to >= images.length) return
    setImages((prev) => {
      const next = [...prev]
      const [it] = next.splice(from, 1)
      next.splice(to, 0, it)
      return next
    })
  })
  const remove = touch((id) => {
    setImages((prev) => prev.filter((x) => x.id !== id))
    if (coverId === id) setCoverId(images.find((x) => x.id !== id)?.id || null)
  })
  const setCaption = touch((id, caption) => setImages((prev) => prev.map((x) => (x.id === id ? { ...x, caption } : x))))

  const validate = (publishing) => {
    const e = {}
    if (!title.trim()) e.title = 'Give your project a title'
    if (publishing) {
      if (!images.length) e.images = 'Add at least one image'
      if (!field) e.field = 'Choose a creative field'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const save = async (status) => {
    if (saving) return
    if (processing) return dispatch(pushToast({ type: 'info', message: 'Still processing images…' }))
    if (!validate(status === 'published')) return dispatch(pushToast({ type: 'error', message: 'Please fix the highlighted fields' }))
    const cleanImages = images.map(({ id, url, caption }) => ({ id, url, caption }))
    const cover = cleanImages.find((i) => i.id === coverId)?.url || cleanImages[0]?.url || ''
    const data = { title: title.trim(), description: description.trim(), field: field || 'graphic-design', tags, tools, visibility, images: cleanImages, cover, status }
    let target
    setSaving(true)
    try {
      target = editing
        ? await dispatch(updateProject({ id: editing.id, changes: data })).unwrap()
        : await dispatch(createProject(data)).unwrap()
    } catch {
      setSaving(false) // error toast comes from the API listener
      return
    }
    setSaving(false)
    setDirty(false)
    if (status === 'published') {
      dispatch(pushToast({ message: editing && editing.status === 'published' ? 'Project updated' : 'Project published 🚀' }))
      navigate(`/project/${target.slug}`)
    } else {
      dispatch(pushToast({ message: 'Draft saved' }))
      navigate('/dashboard?tab=drafts')
    }
  }

  const toggleTool = touch((t) => setTools((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])))
  const cover = images.find((i) => i.id === coverId)

  return (
    <div className="bg-neutral-50 dark:bg-neutral-950">
      <div className="container-x py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold">{editing ? 'Edit project' : 'Create a project'}</h1>
            {editing && <p className="text-sm text-ink-soft">Status: <b className="capitalize">{editing.status}</b></p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-outline" onClick={() => setPreview(true)}><Eye size={16} /> Preview</button>
            <button className="btn-outline" onClick={() => save('draft')} disabled={processing || saving}>{editing?.status === 'published' ? 'Unpublish to Draft' : 'Save as Draft'}</button>
            <button className="btn-primary" onClick={() => save('published')} disabled={processing || saving}>{(processing || saving) && <Loader2 size={16} className="animate-spin" />}{editing?.status === 'published' ? 'Save Changes' : 'Publish'}</button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Canvas */}
          <section className="min-w-0 space-y-4">
            <div
              onDragOver={(e) => { e.preventDefault(); if (dragIdx === null) setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); if (dragIdx === null) addFiles(e.dataTransfer.files) }}
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white px-6 py-12 text-center transition dark:bg-neutral-900 ${dragOver ? 'border-brand bg-brand-soft' : errors.images ? 'border-red-400' : 'border-neutral-300 dark:border-neutral-700'}`}
            >
              <ImagePlus size={40} className="text-brand" />
              <h2 className="mt-3 text-lg font-bold">Drag & drop images here</h2>
              <p className="mt-1 text-sm text-ink-soft">JPG, PNG, WEBP or GIF · up to {MAX_FILE_MB}MB each · max {MAX_IMAGES} images</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button className="btn-primary" onClick={() => fileRef.current?.click()}><ImageIcon size={16} /> Browse files</button>
                <button className="btn-outline" onClick={addSample}><Shuffle size={16} /> Add sample image</button>
              </div>
              <input ref={fileRef} type="file" accept={ACCEPTED_IMAGES.join(',')} multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
              {errors.images && <p className="field-error mt-3">{errors.images}</p>}
            </div>

            {images.length > 0 && (
              <ol className="space-y-4">
                {images.map((im, i) => (
                  <li
                    key={im.id}
                    draggable
                    onDragStart={() => setDragIdx(i)}
                    onDragEnd={() => setDragIdx(null)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (dragIdx !== null && dragIdx !== i) move(dragIdx, i); setDragIdx(null) }}
                    className={`group overflow-hidden rounded-xl border bg-white dark:bg-neutral-900 ${dragIdx === i ? 'opacity-50' : ''} ${coverId === im.id ? 'border-brand ring-2 ring-brand/30' : 'border-line dark:border-neutral-800'}`}
                  >
                    <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-sm dark:border-neutral-800">
                      <GripVertical size={16} className="cursor-grab text-ink-mute" aria-hidden />
                      <span className="font-semibold">Image {i + 1}</span>
                      {coverId === im.id && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">Cover</span>}
                      {im.processing && <span className="flex items-center gap-1 text-xs text-ink-soft"><Loader2 size={12} className="animate-spin" /> processing</span>}
                      <div className="ml-auto flex items-center gap-1">
                        <button className="icon-btn h-8 w-8" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={15} /></button>
                        <button className="icon-btn h-8 w-8" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} aria-label="Move down"><ArrowDown size={15} /></button>
                        <button className="icon-btn h-8 w-8" onClick={touch(() => setCoverId(im.id))} aria-label="Set as cover" title="Set as cover"><Star size={15} fill={coverId === im.id ? 'currentColor' : 'none'} className={coverId === im.id ? 'text-brand' : ''} /></button>
                        <button className="icon-btn h-8 w-8 hover:text-red-600" onClick={() => remove(im.id)} aria-label="Remove image"><Trash2 size={15} /></button>
                      </div>
                    </div>
                    <img src={im.previewUrl || im.url} alt={im.caption || `Image ${i + 1}`} className="block max-h-[520px] w-full bg-neutral-100 object-contain dark:bg-neutral-950" />
                    <input value={im.caption} onChange={(e) => setCaption(im.id, e.target.value)} placeholder="Add a caption (optional)" className="w-full border-t border-line bg-transparent px-4 py-2.5 text-sm outline-none dark:border-neutral-800" />
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Settings */}
          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            <div className="card space-y-4 p-5">
              <div>
                <label className="label" htmlFor="up-title">Project title *</label>
                <input id="up-title" className={`input ${errors.title ? 'border-red-400' : ''}`} value={title} maxLength={80} onChange={touch((e) => { setTitle(e.target.value); setErrors((x) => ({ ...x, title: undefined })) })} placeholder="Give your project a title" />
                {errors.title && <p className="field-error">{errors.title}</p>}
              </div>
              <div>
                <label className="label" htmlFor="up-desc">Description</label>
                <textarea id="up-desc" className="textarea" rows={4} maxLength={2000} value={description} onChange={touch((e) => setDescription(e.target.value))} placeholder="Tell the story behind the project" />
              </div>
              <div>
                <label className="label" htmlFor="up-field">Creative field *</label>
                <select id="up-field" className={`input ${errors.field ? 'border-red-400' : ''}`} value={field} onChange={touch((e) => { setField(e.target.value); setErrors((x) => ({ ...x, field: undefined })) })}>
                  <option value="">Select a field…</option>
                  {FIELDS.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}
                </select>
                {errors.field && <p className="field-error">{errors.field}</p>}
              </div>
            </div>

            <div className="card p-5">
              <div className="label">Cover image</div>
              {cover ? (
                <Img src={cover.previewUrl || cover.url} className="aspect-[808/632] w-full rounded-md object-cover" alt="Cover" />
              ) : (
                <div className="flex aspect-[808/632] items-center justify-center rounded-md bg-neutral-100 text-sm text-ink-soft dark:bg-neutral-800">Add images, then ★ one as cover</div>
              )}
              {images.length > 1 && (
                <div className="mt-2 flex gap-1.5 overflow-x-auto scrollbar-none">
                  {images.map((im) => (
                    <button key={im.id} onClick={touch(() => setCoverId(im.id))} className={`h-12 w-16 shrink-0 overflow-hidden rounded ${coverId === im.id ? 'ring-2 ring-brand' : 'opacity-70 hover:opacity-100'}`} aria-label="Use as cover">
                      <img src={im.previewUrl || im.url} className="h-full w-full object-cover" alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="card space-y-4 p-5">
              <div>
                <div className="label">Tags</div>
                <SkillPicker value={tags} onChange={touch(setTags)} max={10} />
              </div>
              <div>
                <div className="label">Tools used</div>
                <div className="flex flex-wrap gap-1.5">
                  {TOOLS.map((t) => (
                    <button key={t} type="button" onClick={() => toggleTool(t)} className={`chip h-7 text-xs ${tools.includes(t) ? 'chip-active' : ''}`} aria-pressed={tools.includes(t)}>{t}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="label">Visibility</div>
                <div className="grid grid-cols-2 gap-2">
                  {[['public', Globe, 'Public'], ['private', Lock, 'Private']].map(([v, Icon, l]) => (
                    <button key={v} type="button" onClick={touch(() => setVisibility(v))} className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${visibility === v ? 'border-brand bg-brand-soft text-brand dark:bg-blue-500/10' : 'border-line dark:border-neutral-700'}`}>
                      <Icon size={15} /> {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <Link to="/dashboard" className="btn-ghost w-full"><X size={16} /> Cancel</Link>
          </aside>
        </div>
      </div>
      {preview && <PreviewModal me={me} data={{ title, description, field, tags, images: images.map((i) => ({ ...i, url: i.previewUrl || i.url })) }} onClose={() => setPreview(false)} />}
    </div>
  )
}
