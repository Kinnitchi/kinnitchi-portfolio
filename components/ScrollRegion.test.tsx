import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ScrollRegion from "./ScrollRegion";

const LABEL = "Diagrama do fluxo";

let resizeCallback: ResizeObserverCallback | undefined;

class MockResizeObserver {
  constructor(callback: ResizeObserverCallback) {
    resizeCallback = callback;
  }
  observe() {}
  disconnect() {}
  unobserve() {}
}

function setWidths(element: HTMLElement, scrollWidth: number, clientWidth: number) {
  Object.defineProperty(element, "scrollWidth", { value: scrollWidth, configurable: true });
  Object.defineProperty(element, "clientWidth", { value: clientWidth, configurable: true });
}

describe("ScrollRegion", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resizeCallback = undefined;
  });

  it("stays a plain, unfocusable wrapper while its content fits", () => {
    const { container } = render(
      <ScrollRegion label={LABEL}>
        <span>diagrama</span>
      </ScrollRegion>,
    );
    const wrapper = container.firstElementChild as HTMLElement;

    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(wrapper).not.toHaveAttribute("tabindex");
    expect(wrapper).toHaveAttribute("data-scrollable", "false");
  });

  it("becomes a labelled, focusable region once the content overflows", () => {
    const { container } = render(
      <ScrollRegion label={LABEL}>
        <span>diagrama</span>
      </ScrollRegion>,
    );
    const wrapper = container.firstElementChild as HTMLElement;

    setWidths(wrapper, 576, 320);
    act(() => resizeCallback?.([], {} as ResizeObserver));

    const region = screen.getByRole("region", { name: LABEL });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveAttribute("data-scrollable", "true");
  });

  it("degrades to a plain wrapper when ResizeObserver is unavailable", () => {
    vi.stubGlobal("ResizeObserver", undefined);

    render(
      <ScrollRegion label={LABEL}>
        <span>diagrama</span>
      </ScrollRegion>,
    );

    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});
