/** Longest name the API accepts. */
export const MAX_NAME_LENGTH = 200

/** 1 → "1 head", 5 → "5 heads" */
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** 1234567 → "12,34,567" */
export const fmtWhole = (n: number) => n.toLocaleString('en-IN')

/** Same name: spaces around it and capital / small letters do not matter. */
export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
