// Single place that configures Mongoose. Model files import mongoose from HERE so the global
// toJSON plugin is always registered before any schema is compiled, whatever the import order.
import mongoose from 'mongoose'
import { toJSONPlugin } from '../utils/toJSON.plugin.js'

mongoose.plugin(toJSONPlugin)
mongoose.set('strictQuery', true)

export default mongoose
