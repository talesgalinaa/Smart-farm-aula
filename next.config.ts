import { withNextVideo } from "next-video/process";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false
};

export default withNextVideo(nextConfig);