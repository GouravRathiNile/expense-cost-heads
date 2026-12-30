/**
 * Fake network call. Resolves with a deep copy of `data` after `ms` milliseconds.
 *   mockRequest(rows)                          → resolves in 600ms
 *   mockRequest(rows, 800, { failRate: 0.3 })  → fails ~30% of the time (error-path testing)
 */
export const mockRequest = (data, ms = 600, { failRate = 0, errorMessage = 'Something went wrong' } = {}) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (failRate > 0 && Math.random() < failRate) {
        reject(new Error(errorMessage))
        return
      }
      resolve(data === undefined ? data : structuredClone(data))
    }, ms)
  })

/** Global switch for error testing from the browser console: window.__MOCK_FAIL_RATE__ = 0.5 */
export const globalFailRate = () =>
  typeof window !== 'undefined' && typeof window.__MOCK_FAIL_RATE__ === 'number' ? window.__MOCK_FAIL_RATE__ : 0
