import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // El catálogo fijo de /productos se dio de baja: todo lo que está online
      // sale de Firestore y vive en /tienda. Los links viejos siguen funcionando.
      { source: "/productos", destination: "/tienda", permanent: true },
    ];
  },
};

export default nextConfig;

