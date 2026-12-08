export function mergeDeep(base, override) {
  if (Array.isArray(base)) {
    if (!Array.isArray(override)) return base
    const length = Math.max(base.length, override.length)
    return Array.from({ length }, (_, index) => {
      const next = override[index]
      if (next === undefined || next === null) return base[index]
      return next && typeof next === 'object' ? mergeDeep(base[index], next) : next
    })
  }
  if (!override || typeof override !== 'object' || Array.isArray(override)) return override ?? base
  const result = { ...(base || {}) }
  Object.entries(override).forEach(([key, value]) => {
    result[key] = value && typeof value === 'object'
      ? mergeDeep(base?.[key], value)
      : value
  })
  return result
}
