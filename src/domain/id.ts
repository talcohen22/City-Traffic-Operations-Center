// Not crypto.randomUUID: browsers only provide it on HTTPS and localhost.
export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
