import { vi } from "vitest";

/** Minimal controllable IntersectionObserver for jsdom tests. */
export class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];

  readonly observed: Element[] = [];
  readonly disconnect = vi.fn();
  readonly unobserve = vi.fn();

  constructor(
    private readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    MockIntersectionObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed.push(element);
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  /** Fires the callback as if the given sections changed intersection state. */
  emit(changes: ReadonlyArray<{ id: string; isIntersecting: boolean }>): void {
    const entries = changes.map(({ id, isIntersecting }) => {
      const target = this.observed.find((el) => el.id === id);
      if (!target) throw new Error(`Element #${id} is not observed.`);
      return { target, isIntersecting } as unknown as IntersectionObserverEntry;
    });
    this.callback(entries, this as unknown as IntersectionObserver);
  }

  static latest(): MockIntersectionObserver {
    const instance = MockIntersectionObserver.instances.at(-1);
    if (!instance) throw new Error("No IntersectionObserver was created.");
    return instance;
  }

  static reset(): void {
    MockIntersectionObserver.instances = [];
  }
}

export function installMockIntersectionObserver(): void {
  MockIntersectionObserver.reset();
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
}

export function mountSections(ids: readonly string[]): () => void {
  const nodes = ids.map((id) => {
    const section = document.createElement("section");
    section.id = id;
    document.body.appendChild(section);
    return section;
  });
  return () => nodes.forEach((node) => node.remove());
}
