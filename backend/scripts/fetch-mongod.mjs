// Build step (Render): download the MongoDB binary used when MONGODB_URI is empty, so the first
// start doesn't have to. Saved in MONGOMS_DOWNLOAD_DIR (render.yaml sets backend/.mongo-bin).
// Skipped automatically when MONGODB_URI is set.
if (process.env.MONGODB_URI) {
  console.log('MONGODB_URI is set — no bundled MongoDB needed.')
  process.exit(0)
}
const { MongoBinary } = await import('mongodb-memory-server-core')
const bin = await MongoBinary.getPath()
console.log('Bundled MongoDB ready:', bin)
