"use client";

import { CrudModule } from "@/components/crud-module";
import { suppliersConfig } from "@/lib/module-configs";

export default function SuppliersPage() {
  return <CrudModule config={suppliersConfig} />;
}
