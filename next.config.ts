import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/accomplishments", destination: "/#timeline", permanent: false },
      { source: "/subsystems/ai-research", destination: "/subsystems?d=research", permanent: false },
      { source: "/subsystems/:slug", destination: "/subsystems?d=:slug", permanent: false },
      { source: "/team", destination: "/subsystems", permanent: false },
      { source: "/team/the-board", destination: "/subsystems?d=board", permanent: false },
      { source: "/team/:slug", destination: "/subsystems?d=:slug", permanent: false },
    ];
  },
};

export default nextConfig;
