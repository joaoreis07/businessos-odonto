"use client";

import { HomeBody } from "@/modules/home/home-body";
import { DEMO_HOME_SHORTCUTS } from "@/modules/home/home-shortcuts";
import { useDemoStore } from "../store";

export function DemoDashboard() {
  const { userName } = useDemoStore();
  return <HomeBody userName={userName} shortcuts={DEMO_HOME_SHORTCUTS} />;
}
