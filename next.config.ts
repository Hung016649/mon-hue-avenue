import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Server Action mặc định chỉ nhận body 1MB; ảnh món/QR (đã thu nhỏ ở trình duyệt) cần dư địa hơn
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
