
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static.wixstatic.com",
      },
      {
        protocol: "https",
        hostname: "down-br.img.susercontent.com",
      },
      {
        protocol: "https",
        hostname: "photos.enjoei.com.br",
      },
      {
        protocol: "https",
        hostname: "cdn.awsli.com.br",
      },
      {
        protocol: "https",
        hostname: "images3.kabum.com.br",
      },
      {
        protocol: "https",
        hostname: "bookshop.arnolfini.org.uk",
      },
      {
        protocol: "https",
        hostname: "darkside.vtexassets.com",
      },
      {
        protocol: "https",
        hostname: "staticbv.bvirtual.com.br",
      },
      {
        protocol: "https",
        hostname: "livrariascuritiba.vteximg.com.br",
      },
      {
        protocol: "https",
        hostname: "martinsfontespaulista.vteximg.com.br",
      },
      {
        protocol: "https",
        hostname: "img.wook.pt",
      },
    ],
  },
};

export default nextConfig;
