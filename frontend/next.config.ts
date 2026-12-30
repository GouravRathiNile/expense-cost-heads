import path from 'node:path'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Do not generate AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The workspace root, where node_modules is.
  turbopack: { root: path.join(import.meta.dirname, '..') },
}

export default nextConfig
