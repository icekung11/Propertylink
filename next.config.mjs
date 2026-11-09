import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

// Keep production builds from replacing the running development server's assets.
export default function nextConfig(phase) {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  };
}
