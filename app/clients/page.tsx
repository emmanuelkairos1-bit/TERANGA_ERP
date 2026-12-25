"use client";

import { CrudModule } from "@/components/crud-module";
import { clientsConfig } from "@/lib/module-configs";

export default function ClientsPage() {
  return <CrudModule config={clientsConfig} />;
}
