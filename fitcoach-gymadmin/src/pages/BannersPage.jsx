import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { SkeletonCards } from '../components/common/SkeletonLoader'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { useToast } from '../components/common/Toast'

const BASE_URL = import.meta.env.VITE_API_URL || 'https://fitcoach-backend-e9bp.onrender.com'

const s = {
  page: { padding: '24px', maxWidth: '1400px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
  title: { fontSize: '24px', fontWeight: '800', color: '#f1f5f9' },
  btn: {
    padding: '10px 20px', background: 'linear-gradient(135deg,#00d4aa,#0ea5e9)',
    border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600',
    fontSize: '14px', cursor: 'pointer', fontFamily: 'Inter,sans-serif',
    display: 'inline-flex', alignItems: 'center', gap: '6px',
  },
  actionBtn: (bg, color) => ({
    padding: '6px 12px', background: bg, border: 'none', borderRadius: '6px',
    color: color, fontWeight: '600', fontSize: '12px', cursor: 'pointer',
    fontFamily: 'Inter,sans-serif', transition: 'all 0.15s ease',
  }),
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' },
  bannerCard: {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px', overflow: 'hidden', transition: 'transform 0.2s',
  },
  image: { width: '100%', height: '180px', objectFit: 'cover' },
  content: { padding: '16px' },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: '#f1f5f9', marginBottom: '6px' },
  cardDesc: { fontSize: '13px', color: '#94a3b8', lineHeight: '1.4', marginBottom: '12px' },
  cardMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#64748b' },
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalBox: { background: '#1a1d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '480px' },
  input: { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', outline: 'none', fontFamily: 'Inter,sans-serif', marginBottom: '12px' },
  label: { display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px', fontWeight: '500' },
}

export default function BannersPage() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  
  const [modal, setModal] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const toast = useToast()

  const loadBanners = async () => {
    setLoading(true)
    setFetchError('')
    try {
      const res = await api.get('/gym/banners')
      setBanners(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      setFetchError(err.userFriendlyMessage || err.response?.data?.message || 'Failed to load advertisement banners')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBanners()
  }, [])

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setSelectedFile(file)
    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('image', file)

      const res = await api.post('/gym/banners/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      setImageUrl(res.data.imageUrl)
      toast.showSuccess('Image uploaded successfully')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image file')
    } finally {
      setUploading(false)
    }
  }

  const handlePublish = async (e) => {
    e.preventDefault()
    if (!imageUrl) {
      setError('Please upload an image or provide an Image URL')
      return
    }

    setUploading(true)
    setError('')

    try {
      await api.post('/gym/banners', {
        title,
        description,
        imageUrl,
      })

      toast.showSuccess('Advertisement published to clients dashboard!')
      setModal(false)
      setTitle('')
      setDescription('')
      setImageUrl('')
      setSelectedFile(null)
      loadBanners()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish advertisement')
    } finally {
      setUploading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.delete(`/gym/banners/${deleteId}`)
      toast.showSuccess('Advertisement removed')
      setDeleteId(null)
      loadBanners()
    } catch (err) {
      toast.showError(err.response?.data?.message || 'Failed to remove banner')
    } finally {
      setDeleting(false)
    }
  }

  const resolveImage = (url) => {
    if (!url) return ''
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    return `${BASE_URL}${url}`
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.title}>📢 Advertisements & Banners ({banners.length})</h2>
        <button style={s.btn} onClick={() => { setError(''); setModal(true); }}>
          + Publish New Ad
        </button>
      </div>

      {loading ? (
        <SkeletonCards count={3} />
      ) : fetchError ? (
        <ErrorState message={fetchError} onRetry={loadBanners} />
      ) : banners.length === 0 ? (
        <EmptyState
          icon="📢"
          title="No Advertisements Published"
          description="Publish promotional banners, gym offers, or event announcements to display live on all client dashboards."
          actionLabel="+ Publish New Ad"
          onAction={() => { setError(''); setModal(true); }}
        />
      ) : (
        <div style={s.grid}>
          {banners.map((b) => (
            <div key={b._id} style={s.bannerCard}>
              <img src={resolveImage(b.imageUrl)} alt={b.title || 'Gym Banner'} style={s.image} />
              <div style={s.content}>
                <div style={s.cardTitle}>{b.title || 'Promotional Banner'}</div>
                {b.description && <div style={s.cardDesc}>{b.description}</div>}
                <div style={s.cardMeta}>
                  <span>📅 {new Date(b.createdAt).toLocaleDateString()}</span>
                  <button
                    style={s.actionBtn('rgba(239,68,68,0.15)', '#f87171')}
                    onClick={() => setDeleteId(b._id)}
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload & Publish Modal */}
      {modal && (
        <div style={s.modal} onClick={(e) => e.target === e.currentTarget && setModal(false)}>
          <div style={s.modalBox}>
            <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>
              Publish Advertisement Banner
            </h3>

            {error && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px 14px', color: '#f87171', fontSize: '13px', marginBottom: '14px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handlePublish}>
              <div>
                <label style={s.label}>Ad Title / Offer Name</label>
                <input
                  style={s.input}
                  type="text"
                  placeholder="e.g. Summer Fitness Bootcamp 20% Off!"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={s.label}>Description / Details</label>
                <textarea
                  style={{ ...s.input, height: '80px', resize: 'none' }}
                  placeholder="Brief details about the promotion or gym announcement…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={s.label}>Upload Banner Image</label>
                <input
                  style={{ ...s.input, padding: '8px' }}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>

              <div style={{ textAlign: 'center', color: '#64748b', fontSize: '12px', marginBottom: '12px' }}>
                — OR PROVIDE DIRECT IMAGE URL —
              </div>

              <div>
                <label style={s.label}>Image Web URL</label>
                <input
                  style={s.input}
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>

              {imageUrl && (
                <div style={{ marginBottom: '16px', borderRadius: '12px', overflow: 'hidden', height: '140px', background: 'rgba(0,0,0,0.3)' }}>
                  <img src={resolveImage(imageUrl)} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  style={{ ...s.btn, background: 'rgba(255,255,255,0.08)', flex: 1, justifyContent: 'center' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  style={{ ...s.btn, flex: 1, justifyContent: 'center' }}
                >
                  {uploading ? 'Publishing…' : '📢 Publish Ad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteId}
        title="Remove Advertisement Banner?"
        message="This advertisement image will no longer appear on client dashboards."
        confirmText="Remove Ad"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}
