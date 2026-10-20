"use client";

import { TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import {
  CHART_TAB_CLASS,
  CHART_TAB_LABEL_CLASS,
  PATIENT_CHART_TABS,
} from "../utils/patient-chart";

export function PatientChartTabBar() {
  return (
    <div className="min-w-0 overflow-x-auto overscroll-x-contain border-b border-[#E8E8E6] [scrollbar-width:thin]">
      <TabsList className="inline-flex h-[52px] w-max min-w-full snap-x snap-mandatory justify-start gap-0 rounded-none border-0 bg-transparent p-0 shadow-none">
        {PATIENT_CHART_TABS.map(({ value, label }) => (
          <TabsTrigger key={value} value={value} className={CHART_TAB_CLASS}>
            <span className={CHART_TAB_LABEL_CLASS}>{label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  );
}
