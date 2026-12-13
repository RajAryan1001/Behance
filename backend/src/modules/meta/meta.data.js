// Static taxonomies shared with the frontend (src/data/fields.js). Served by GET /api/meta.
export const FIELDS = [
  { slug: 'graphic-design', name: 'Graphic Design', color: '#F4B740', seed: 'field-graphic' },
  { slug: 'ui-ux', name: 'UI/UX', color: '#7B61FF', seed: 'field-uiux' },
  { slug: 'illustration', name: 'Illustration', color: '#FF6B6B', seed: 'field-illus' },
  { slug: 'photography', name: 'Photography', color: '#2EC4B6', seed: 'field-photo' },
  { slug: 'branding', name: 'Branding', color: '#FF9F1C', seed: 'field-brand' },
  { slug: 'animation', name: 'Animation', color: '#E71D36', seed: 'field-anim' },
  { slug: 'motion-graphics', name: 'Motion Graphics', color: '#5E60CE', seed: 'field-motion' },
  { slug: '3d-art', name: '3D Art', color: '#48BFE3', seed: 'field-3d' },
  { slug: 'architecture', name: 'Architecture', color: '#6C757D', seed: 'field-arch' },
  { slug: 'product-design', name: 'Product Design', color: '#06D6A0', seed: 'field-product' },
  { slug: 'fashion', name: 'Fashion', color: '#EF476F', seed: 'field-fashion' },
  { slug: 'advertising', name: 'Advertising', color: '#118AB2', seed: 'field-ads' },
  { slug: 'web-design', name: 'Web Design', color: '#073B4C', seed: 'field-web' },
]

export const TOOLS = [
  'Photoshop', 'Illustrator', 'Figma', 'Blender', 'Cinema 4D', 'After Effects',
  'Lightroom', 'InDesign', 'Procreate', 'Premiere Pro', 'Rhino', 'Spline',
]

export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'appreciated', label: 'Most Appreciated' },
  { value: 'viewed', label: 'Most Viewed' },
  { value: 'recent', label: 'Most Recent' },
  { value: 'discussed', label: 'Most Discussed' },
]

export const AUCTION_DURATIONS = [
  [1, '1 hour'],
  [24, '1 day'],
  [72, '3 days'],
  [168, '7 days'],
]
