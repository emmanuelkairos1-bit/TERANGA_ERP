"use client";

import { CrudModule } from "@/components/crud-module";
import { productsConfig } from "@/lib/module-configs";

export default function ProductsPage() {
  return <CrudModule config={productsConfig} />;
}
