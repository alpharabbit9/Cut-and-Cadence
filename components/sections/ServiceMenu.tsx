"use client";

import { useState } from "react";
import { Filters } from "@/components/ui/Filters";
import { categoryLabels, services } from "@/lib/data/services";
import type { ServiceCategory } from "@/lib/booking/types";
import { ServiceMenuCard } from "./ServiceCard";

type Filter = "all" | ServiceCategory;
const options = [
  { value: "all" as Filter, label: "All" },
  ...(Object.keys(categoryLabels) as ServiceCategory[]).map((value) => ({ value: value as Filter, label: categoryLabels[value] })),
];

export function ServiceMenu() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = services.filter((service) => filter === "all" || service.category === filter);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Filters label="Filter services by category" options={options} value={filter} onChange={setFilter} />
        <p role="status" className="text-[15px] font-semibold text-muted">{shown.length} {shown.length === 1 ? "service" : "services"}</p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {shown.map((service) => (
          <li key={`${filter}-${service.id}`} className="filter-in"><ServiceMenuCard service={service} /></li>
        ))}
      </ul>
    </>
  );
}
