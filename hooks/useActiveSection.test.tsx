import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installMockIntersectionObserver, MockIntersectionObserver, mountSections } from "@/test/intersection-observer";
import { useActiveSection } from "./useActiveSection";

const IDS = ["inicio", "sobre", "casos"] as const;

describe("useActiveSection", () => {
  let unmountSections: () => void;

  beforeEach(() => {
    installMockIntersectionObserver();
    unmountSections = mountSections(IDS);
  });

  afterEach(() => {
    unmountSections();
    vi.unstubAllGlobals();
  });

  it("starts on the first section", () => {
    const { result } = renderHook(() => useActiveSection(IDS));

    expect(result.current).toBe("inicio");
  });

  it("observes every section with a band around the middle of the viewport", () => {
    renderHook(() => useActiveSection(IDS));
    const observer = MockIntersectionObserver.latest();

    expect(observer.observed.map((el) => el.id)).toEqual([...IDS]);
    expect(observer.options?.rootMargin).toBe("-45% 0px -50% 0px");
  });

  it("switches to the section that enters the band", () => {
    const { result } = renderHook(() => useActiveSection(IDS));

    act(() => MockIntersectionObserver.latest().emit([{ id: "casos", isIntersecting: true }]));

    expect(result.current).toBe("casos");
  });

  it("ignores sections that leave the band", () => {
    const { result } = renderHook(() => useActiveSection(IDS));
    act(() => MockIntersectionObserver.latest().emit([{ id: "sobre", isIntersecting: true }]));

    act(() => MockIntersectionObserver.latest().emit([{ id: "sobre", isIntersecting: false }]));

    expect(result.current).toBe("sobre");
  });

  it("skips ids that are not in the document", () => {
    renderHook(() => useActiveSection([...IDS, "missing"]));

    expect(MockIntersectionObserver.latest().observed).toHaveLength(IDS.length);
  });

  it("disconnects when unmounted", () => {
    const { unmount } = renderHook(() => useActiveSection(IDS));
    const observer = MockIntersectionObserver.latest();

    unmount();

    expect(observer.disconnect).toHaveBeenCalled();
  });

  it("does not recreate the observer when re-rendered with an equal list", () => {
    const { rerender } = renderHook(({ ids }) => useActiveSection(ids), { initialProps: { ids: [...IDS] } });

    rerender({ ids: [...IDS] });

    expect(MockIntersectionObserver.instances).toHaveLength(1);
  });

  it("falls back to the first section when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    const { result } = renderHook(() => useActiveSection(IDS));

    expect(result.current).toBe("inicio");
  });
});
