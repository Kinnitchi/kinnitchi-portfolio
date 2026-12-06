import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { steps } from "@/data/portfolio";
import { installMockIntersectionObserver, MockIntersectionObserver, mountSections } from "@/test/intersection-observer";
import Navbar from "./Navbar";

describe("Navbar", () => {
  let unmountSections: () => void;

  beforeEach(() => {
    installMockIntersectionObserver();
    unmountSections = mountSections(steps.map((s) => s.id));
  });

  afterEach(() => {
    unmountSections();
    vi.unstubAllGlobals();
    document.body.style.overflow = "";
  });

  it("links to every step of the page", () => {
    render(<Navbar />);
    const nav = screen.getByRole("navigation", { name: "Navegação principal" });

    for (const step of steps.slice(1)) {
      expect(within(nav).getByRole("link", { name: step.label })).toHaveAttribute("href", `#${step.id}`);
    }
  });

  it("shows which step of the flow the reader is on", () => {
    render(<Navbar />);

    expect(screen.getByTestId("step-indicator")).toHaveTextContent(`Etapa 01/0${steps.length} · Início`);
  });

  it("updates the step indicator and marks the current link as the section scrolls", () => {
    render(<Navbar />);

    act(() => MockIntersectionObserver.latest().emit([{ id: "casos", isIntersecting: true }]));

    expect(screen.getByTestId("step-indicator")).toHaveTextContent("Etapa 04/06 · Casos");
    const nav = screen.getByRole("navigation", { name: "Navegação principal" });
    expect(within(nav).getByRole("link", { name: "Casos" })).toHaveAttribute("aria-current", "location");
  });

  it("opens and closes the mobile menu, locking page scroll while open", async () => {
    const user = userEvent.setup();
    render(<Navbar />);
    const toggle = screen.getByRole("button", { name: "Abrir menu" });

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Fechar menu" })).toBe(toggle);
    expect(document.getElementById("mobile-menu")).toHaveAttribute("data-state", "open");
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");
  });

  it("closes the mobile menu with Escape and returns focus to the toggle", async () => {
    const user = userEvent.setup();
    render(<Navbar />);
    const toggle = screen.getByRole("button", { name: "Abrir menu" });
    await user.click(toggle);

    await user.keyboard("{Escape}");

    expect(document.getElementById("mobile-menu")).toHaveAttribute("data-state", "closed");
    expect(toggle).toHaveFocus();
  });

  it("closes the mobile menu after choosing a destination", async () => {
    const user = userEvent.setup();
    render(<Navbar />);
    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    const menu = document.getElementById("mobile-menu")!;

    await user.click(within(menu).getByRole("link", { name: /Contato/ }));

    expect(menu).toHaveAttribute("data-state", "closed");
  });

  it("moves focus into the menu when it opens", async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));

    const menu = document.getElementById("mobile-menu")!;
    expect(within(menu).getAllByRole("link")[0]).toHaveFocus();
  });
});
