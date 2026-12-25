"use client";

import { CrudModule } from "@/components/crud-module";
import { expensesConfig } from "@/lib/module-configs";

export default function ExpensesPage() {
  return <CrudModule config={expensesConfig} />;
}
