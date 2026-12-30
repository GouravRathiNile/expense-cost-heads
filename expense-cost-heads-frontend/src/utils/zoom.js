/** Image zoom: 40% – 300%, step 20%, default 100% (Standard Definitions, image lightbox). */
export const ZOOM = { min: 0.4, max: 3, step: 0.2, base: 1 }
export const clampZoom = (z) => Math.round(Math.min(ZOOM.max, Math.max(ZOOM.min, z)) * 10) / 10
