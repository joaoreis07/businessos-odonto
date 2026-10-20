import { describe, expect, it } from "vitest";
import {
  HEADER_ICON_GAP_PX,
  HEADER_ICON_SIZE_PX,
  HEADER_SEARCH_MAX_PX,
  headerSearchClass,
  headerSearchWideClass,
} from "./header-layout";

describe("header global 2.0", () => {
  it("limita a busca a 615 px e afasta os ícones ~50 px centro a centro", () => {
    expect(HEADER_SEARCH_MAX_PX).toBe(615);
    expect(HEADER_ICON_SIZE_PX + HEADER_ICON_GAP_PX).toBe(48);
    expect(headerSearchClass()).toContain("max-w-[615px]");
    expect(headerSearchClass()).toContain("min-w-0");
    expect(headerSearchWideClass()).toContain("w-[615px]");
    expect(headerSearchWideClass()).toContain("left-1/2");
  });
});
