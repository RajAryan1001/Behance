// Global Mongoose plugin: `_id` → `id`, strip `__v` and any path marked `private: true` in the schema.
export function toJSONPlugin(schema) {
  const privatePaths = Object.entries(schema.paths)
    .filter(([, p]) => p.options?.private)
    .map(([path]) => path)

  const transform = (_doc, ret) => {
    if (ret._id !== undefined) {
      ret.id = String(ret._id)
      delete ret._id
    }
    delete ret.__v
    for (const path of privatePaths) {
      const parts = path.split('.')
      let obj = ret
      for (let i = 0; i < parts.length - 1 && obj; i++) obj = obj[parts[i]]
      if (obj) delete obj[parts.at(-1)]
    }
    return ret
  }

  for (const key of ['toJSON', 'toObject']) {
    const existing = schema.get(key) || {}
    schema.set(key, { virtuals: true, versionKey: false, ...existing, transform })
  }
}
