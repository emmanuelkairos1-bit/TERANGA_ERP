"use client";

import { CrudModule } from "@/components/crud-module";
import { employeesConfig } from "@/lib/module-configs";

export default function EmployeesPage() {
  return <CrudModule config={employeesConfig} />;
}
