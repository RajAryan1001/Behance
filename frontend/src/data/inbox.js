// Seed conversations & notifications for the demo user (id: "me").
const h = (hoursAgo) => new Date(Date.now() - hoursAgo * 3600e3).toISOString()

export const SEED_CONVERSATIONS = [
  {
    id: 'cv1',
    participantId: 'u3',
    messages: [
      { id: 'm1', from: 'u3', text: 'Hi! I saw your latest project — would you be open to a collaboration on a picture book?', at: h(30) },
      { id: 'm2', from: 'me', text: 'Hey Amara! Absolutely, tell me more about the timeline.', at: h(29) },
      { id: 'm3', from: 'u3', text: 'We are aiming for a spring release. I will send the brief tomorrow ✨', at: h(5) },
    ],
    unread: 1,
  },
  {
    id: 'cv2',
    participantId: 'u12',
    messages: [
      { id: 'm4', from: 'u12', text: 'Your branding work is exactly the vibe for our next campaign. Are you available in January?', at: h(52) },
    ],
    unread: 1,
  },
  {
    id: 'cv3',
    participantId: 'u6',
    messages: [
      { id: 'm5', from: 'me', text: 'Thanks for the follow, love what Studio North is doing!', at: h(100) },
      { id: 'm6', from: 'u6', text: 'Likewise — keep sharing!', at: h(98) },
    ],
    unread: 0,
  },
]

export const SEED_NOTIFICATIONS = [
  { id: 'n1', type: 'appreciate', actorId: 'u2', projectId: 'p1', at: h(1), read: false },
  { id: 'n2', type: 'follow', actorId: 'u5', at: h(3), read: false },
  { id: 'n3', type: 'comment', actorId: 'u9', projectId: 'p2', text: 'Gorgeous palette!', at: h(8), read: false },
  { id: 'n4', type: 'featured', projectId: 'p4', at: h(26), read: true },
  { id: 'n5', type: 'message', actorId: 'u12', at: h(52), read: true },
  { id: 'n6', type: 'job', jobId: 'j2', at: h(70), read: true },
]
