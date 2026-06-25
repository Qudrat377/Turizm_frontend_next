import { api } from './api'

const fd = (obj: Record<string, any>) => {
  const f = new FormData()
  Object.entries(obj).forEach(([k, v]) => { if (v !== undefined && v !== null) f.append(k, v) })
  return f
}
const mfd = { headers: { 'Content-Type': 'multipart/form-data' } }

export const auth = {
  signUp:    (d: any) => api.post('/auth/sign-up', d),
  verify:    (d: any) => api.post('/auth/verify-email', d),
  signIn:    (d: any) => api.post('/auth/sign-in', d),
  forgot:    (d: any) => api.post('/auth/forgot-password', d),
  reset:     (d: any) => api.post('/auth/reset-password', d),
  refresh:   (d: any) => api.post('/auth/refresh', d),
  logout:    ()       => api.post('/auth/logout'),
  me:        ()       => api.get('/auth/me'),
}

export const users = {
  me:          ()       => api.get('/users/me'),
  update:      (d: any) => api.patch('/users/me', d),
  avatar:      (f: File) => { const fd2 = new FormData(); fd2.append('file', f); return api.post('/users/me/avatar', fd2, mfd) },
  list:        (p?: any) => api.get('/users/', { params: p }),
  approve:     (id: string) => api.patch(`/users/${id}/approve`),
  block:       (id: string) => api.patch(`/users/${id}/block`),
}

export const guides = {
  list:   (p?: any) => api.get('/guide/', { params: p }),
  get:    (id: string) => api.get(`/guide/${id}`),
  create: (d: any) => api.post('/guide/', fd(d), mfd),
  update: (id: string, d: any) => api.patch(`/guide/${id}`, fd(d), mfd),
  delete: (id: string) => api.delete(`/guide/${id}`),
}

export const bookings = {
  create:    (d: any) => api.post('/booking/', d),
  mine:      ()       => api.get('/booking/my'),
  setStatus: (id: string, status: string) => api.patch(`/booking/${id}/status`, { status }),
}

export const hotels = {
  list:   (p?: any)    => api.get('/hotel/', { params: p }),
  get:    (id: string) => api.get(`/hotel/${id}`),
  slug:   (s: string)  => api.get(`/hotel/slug/${s}`),
  create: (d: any)     => api.post('/hotel/', fd(d), mfd),
  update: (id: string, d: any) => api.patch(`/hotel/${id}`, fd(d), mfd),
}

export const restaurants = {
  list:    (p?: any)    => api.get('/restaurant/', { params: p }),
  get:     (id: string) => api.get(`/restaurant/${id}`),
  create:  (d: any)     => api.post('/restaurant/', fd(d), mfd),
  update:  (id: string, d: any) => api.patch(`/restaurant/${id}`, fd(d), mfd),
  delete:  (id: string) => api.delete(`/restaurant/${id}`),
  restore: (id: string) => api.post(`/restaurant/${id}/restore`),
}

export const events = {
  list:   (p?: any)    => api.get('/events/', { params: p }),
  get:    (id: string) => api.get(`/events/${id}`),
  create: (d: any)     => api.post('/events/', fd(d), mfd),
  update: (id: string, d: any) => api.patch(`/events/${id}`, fd(d), mfd),
  status: (id: string, status: string) => api.patch(`/events/${id}/status`, { status }),
}

export const attractions = {
  list: (p?: any)    => api.get('/attraction/', { params: p }),
  get:  (id: string) => api.get(`/attraction/${id}`),
}

export const museums = {
  list:     (p?: any)    => api.get('/museum/', { params: p }),
  get:      (id: string) => api.get(`/museum/${id}`),
  exhibits: (id: string) => api.get(`/museum/${id}/exhibit`),
  gallery:  (id: string) => api.get(`/museum/${id}/gallery`),
  reviews:  (id: string) => api.get(`/museum/${id}/review`),
  addReview:(id: string, d: any) => api.post(`/museum/${id}/review`, d),
  fav:      (id: string) => api.post(`/museum/${id}/favorite`),
}

export const menuCatalog = {
  list: (p?: any)    => api.get('/menu-catalog/', { params: p }),
  get:  (id: string) => api.get(`/menu-catalog/${id}`),
}

export const menuItems = {
  list: (p?: any) => api.get('/menu-item/', { params: p }),
}

// import { api } from './api'

// const fd = (obj: Record<string, any>) => {
//   const f = new FormData()
//   Object.entries(obj).forEach(([k, v]) => { if (v !== undefined && v !== null) f.append(k, v) })
//   return f
// }
// const mfd = { headers: { 'Content-Type': 'multipart/form-data' } }

// export const auth = {
//   signUp:    (d: any) => api.post('/auth/sign-up', d),
//   verify:    (d: any) => api.post('/auth/verify-email', d),
//   signIn:    (d: any) => api.post('/auth/sign-in', d),
//   forgot:    (d: any) => api.post('/auth/forgot-password', d),
//   reset:     (d: any) => api.post('/auth/reset-password', d),
//   refresh:   (d: any) => api.post('/auth/refresh', d),
//   logout:    ()       => api.post('/auth/logout'),
//   me:        ()       => api.get('/auth/me'),
// }

// export const users = {
//   me:          ()       => api.get('/users/me'),
//   update:      (d: any) => api.patch('/users/me', d),
//   avatar:      (f: File) => { const fd2 = new FormData(); fd2.append('file', f); return api.post('/users/me/avatar', fd2, mfd) },
//   list:        (p?: any) => api.get('/users/', { params: p }),
//   approve:     (id: string) => api.patch(`/users/${id}/approve`),
//   block:       (id: string) => api.patch(`/users/${id}/block`),
// }

// export const guides = {
//   list:   (p?: any) => api.get('/guide/', { params: p }),
//   get:    (id: string) => api.get(`/guide/${id}`),
//   create: (d: any) => api.post('/guide/', fd(d), mfd),
//   update: (id: string, d: any) => api.patch(`/guide/${id}`, fd(d), mfd),
//   delete: (id: string) => api.delete(`/guide/${id}`),
// }

// export const bookings = {
//   create:    (d: any) => api.post('/booking/', d),
//   mine:      ()       => api.get('/booking/my'),
//   setStatus: (id: string, status: string) => api.patch(`/booking/${id}/status`, { status }),
// }

// export const hotels = {
//   list:   (p?: any)    => api.get('/hotel/', { params: p }),
//   get:    (id: string) => api.get(`/hotel/${id}`),
//   slug:   (s: string)  => api.get(`/hotel/slug/${s}`),
//   create: (d: any)     => api.post('/hotel/', fd(d), mfd),
//   update: (id: string, d: any) => api.patch(`/hotel/${id}`, fd(d), mfd),
// }

// export const restaurants = {
//   list:   (p?: any)    => api.get('/restaurant/', { params: p }),
//   get:    (id: string) => api.get(`/restaurant/${id}`),
//   create: (d: any)     => api.post('/restaurant/', fd(d), mfd),
//   update: (id: string, d: any) => api.patch(`/restaurant/${id}`, fd(d), mfd),
// }

// export const events = {
//   list:   (p?: any)    => api.get('/events/', { params: p }),
//   get:    (id: string) => api.get(`/events/${id}`),
//   create: (d: any)     => api.post('/events/', fd(d), mfd),
//   update: (id: string, d: any) => api.patch(`/events/${id}`, fd(d), mfd),
//   status: (id: string, status: string) => api.patch(`/events/${id}/status`, { status }),
// }

// export const attractions = {
//   list: (p?: any)    => api.get('/attraction/', { params: p }),
//   get:  (id: string) => api.get(`/attraction/${id}`),
// }

// export const museums = {
//   list:     (p?: any)    => api.get('/museum/', { params: p }),
//   get:      (id: string) => api.get(`/museum/${id}`),
//   exhibits: (id: string) => api.get(`/museum/${id}/exhibit`),
//   gallery:  (id: string) => api.get(`/museum/${id}/gallery`),
//   reviews:  (id: string) => api.get(`/museum/${id}/review`),
//   addReview:(id: string, d: any) => api.post(`/museum/${id}/review`, d),
//   fav:      (id: string) => api.post(`/museum/${id}/favorite`),
// }

// export const menuCatalog = {
//   list: (p?: any)    => api.get('/menu-catalog/', { params: p }),
//   get:  (id: string) => api.get(`/menu-catalog/${id}`),
// }

// export const menuItems = {
//   list: (p?: any) => api.get('/menu-item/', { params: p }),
// }
