/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [],
  },
  async headers() {
    return [
      {
        source: "/downloads/funding-templates/:path*",
        headers: [
          { key: "Content-Disposition", value: "attachment" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/planning-demo", destination: "/", permanent: true },
      { source: "/planning-demo/proposal", destination: "/contact", permanent: false },
      { source: "/proposal", destination: "/contact", permanent: false },
      { source: "/services", destination: "/", permanent: false },
      { source: "/sectors", destination: "/", permanent: false },
      { source: "/funding-readiness", destination: "/sage", permanent: false },
      { source: "/funding-and-delivery", destination: "/", permanent: false },
      { source: "/portfolio", destination: "/#work", permanent: false },
      { source: "/dashboard", destination: "/contact", permanent: false },
      { source: "/sovereignty-plans/pricing", destination: "/contact?for=government", permanent: false },
      { source: "/sovereignty-plans/request", destination: "/contact?for=government", permanent: false },
    ];
  },
};

export default nextConfig;
