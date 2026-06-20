/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/py/:path*',
        destination: `${process.env.NEXT_PUBLIC_PY_URL}/api/py/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
