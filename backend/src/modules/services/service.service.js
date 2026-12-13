import { ApiError } from '../../utils/ApiError.js'
import { pageMeta, sameId, searchRegex } from '../../utils/helpers.js'
import { User, PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { notify } from '../notifications/notification.service.js'
import { start as startConversation } from '../messages/message.service.js'
import { Inquiry, Service, ServiceRequest, populateServiceOwner } from './service.model.js'

const SORTS = {
  recommended: { rating: -1, reviews: -1, _id: 1 },
  'price-low': { price: 1 },
  'price-high': { price: -1 },
  rating: { rating: -1, reviews: -1 },
  delivery: { deliveryDays: 1 },
  recent: { createdAt: -1 },
}

export async function list({ q, field, min, max, maxDays, owner, sort, page, limit }) {
  const filter = { active: true }
  if (field?.length) filter.field = { $in: field }
  if (owner) filter.ownerId = owner
  if (min != null || max != null) filter.price = { ...(min != null && { $gte: min }), ...(max != null && { $lte: max }) }
  if (maxDays) filter.deliveryDays = { $lte: maxDays }
  if (q) filter.$or = [{ title: searchRegex(q) }, { description: searchRegex(q) }]
  const [items, total] = await Promise.all([
    Service.find(filter).sort(SORTS[sort]).skip((page - 1) * limit).limit(limit).populate(populateServiceOwner),
    Service.countDocuments(filter),
  ])
  return { items, meta: pageMeta({ page, limit }, total) }
}

export async function get(id) {
  const service = await Service.findOne({ _id: id, active: true }).populate(populateServiceOwner)
  if (!service) throw ApiError.notFound('Service not found')
  const more = await Service.find({ ownerId: service.ownerId, active: true, _id: { $ne: service._id } }).limit(4)
  return { ...service.toJSON(), moreFromOwner: more }
}

async function own(id, userId) {
  const service = await Service.findById(id)
  if (!service || !sameId(service.ownerId, userId)) throw ApiError.notFound('Service not found')
  return service
}

export async function create(userId, data) {
  return Service.create({ ...data, ownerId: userId, cover: data.cover || data.images?.[0] || '' })
}

export async function update(id, userId, changes) {
  const service = await own(id, userId)
  service.set(changes)
  await service.save()
  return service
}

/** Soft delete so past requests keep pointing at a real service. */
export async function remove(id, userId) {
  const service = await own(id, userId)
  service.active = false
  await service.save()
}

// ---- Requests ----------------------------------------------------------------------------------
export async function request(serviceId, client, { message, budget, timeline }) {
  const service = await Service.findOne({ _id: serviceId, active: true })
  if (!service) throw ApiError.notFound('Service not found')
  if (sameId(service.ownerId, client._id)) throw ApiError.badRequest('This is your own service')
  const open = await ServiceRequest.exists({ serviceId, requesterId: client._id, status: 'Pending' })
  if (open) throw ApiError.conflict('You already have a pending request for this service')

  const conversation = await startConversation(client, service.ownerId, `Service request — ${service.title}${budget ? ` · US$${budget}` : ''}${timeline ? ` · ${timeline}` : ''}\n\n${message}`)
  const req = await ServiceRequest.create({ serviceId, requesterId: client._id, ownerId: service.ownerId, message, budget, timeline, conversationId: conversation.id })
  await notify({ userId: service.ownerId, type: 'service_request', actorId: client._id, text: `New request for “${service.title}”`, link: `/messages/${conversation.id}` })
  return req
}

const populateRequest = [
  { path: 'service', select: 'title price cover deliveryDays' },
  { path: 'requester', select: PUBLIC_USER_FIELDS },
  { path: 'owner', select: PUBLIC_USER_FIELDS },
]

export const sentRequests = (userId) => ServiceRequest.find({ requesterId: userId }).sort({ createdAt: -1 }).populate(populateRequest)
export const receivedRequests = (userId) => ServiceRequest.find({ ownerId: userId }).sort({ createdAt: -1 }).populate(populateRequest)

// Seller: Accepted / Declined / Completed. Buyer: Cancelled (while pending).
const ALLOWED = {
  owner: { Pending: ['Accepted', 'Declined'], Accepted: ['Completed', 'Declined'] },
  requester: { Pending: ['Cancelled'] },
}

export async function setRequestStatus(reqId, userId, status) {
  const req = await ServiceRequest.findById(reqId).populate('service', 'title')
  if (!req) throw ApiError.notFound('Request not found')
  const role = sameId(req.ownerId, userId) ? 'owner' : sameId(req.requesterId, userId) ? 'requester' : null
  if (!role) throw ApiError.notFound('Request not found')
  if (!ALLOWED[role][req.status]?.includes(status)) throw ApiError.badRequest(`Can’t change a ${req.status.toLowerCase()} request to ${status.toLowerCase()}`)
  req.status = status
  await req.save()
  if (status === 'Completed') await Service.updateOne({ _id: req.serviceId }, { $inc: { ordersCount: 1 } })
  const other = role === 'owner' ? req.requesterId : req.ownerId
  await notify({ userId: other, type: 'service_request_status', actorId: userId, text: `Request for “${req.service?.title}” is now ${status}`, link: '/dashboard?tab=hiring' })
  return req
}

// ---- Hire inquiries -------------------------------------------------------------------------------
export async function sendInquiry(client, { creatorId, projectType, budget, timeline, message }) {
  const creator = await User.findOne({ _id: creatorId, deletedAt: null })
  if (!creator) throw ApiError.notFound('Creator not found')
  if (sameId(creatorId, client._id)) throw ApiError.badRequest('You can’t hire yourself')
  const conversation = await startConversation(client, creatorId, `Hire inquiry — ${projectType} · ${budget} · ${timeline}\n\n${message}`)
  const inquiry = await Inquiry.create({ clientId: client._id, creatorId, projectType, budget, timeline, message, conversationId: conversation.id })
  await notify({ userId: creatorId, type: 'inquiry', actorId: client._id, text: `New hire inquiry: ${projectType}`, link: `/messages/${conversation.id}` })
  return { inquiry, conversationId: conversation.id }
}

export const sentInquiries = (userId) => Inquiry.find({ clientId: userId }).sort({ createdAt: -1 }).populate({ path: 'creator', select: PUBLIC_USER_FIELDS })
export const receivedInquiries = (userId) => Inquiry.find({ creatorId: userId }).sort({ createdAt: -1 }).populate({ path: 'client', select: PUBLIC_USER_FIELDS })
