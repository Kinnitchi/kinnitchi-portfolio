import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CopyEmailButton from "./CopyEmailButton";

const EMAIL = "igor.kinnitchi@gmail.com";

function mockClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}

describe("CopyEmailButton", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
  });

  it("shows the address as a mailto link and a copy button", () => {
    render(<CopyEmailButton email={EMAIL} />);

    expect(screen.getByRole("link", { name: EMAIL })).toHaveAttribute("href", `mailto:${EMAIL}`);
    expect(screen.getByRole("button", { name: "Copiar e-mail" })).toBeInTheDocument();
  });

  it("copies the address and confirms it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<CopyEmailButton email={EMAIL} />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copiar e-mail" }));
    });

    expect(writeText).toHaveBeenCalledWith(EMAIL);
    expect(screen.getByRole("button", { name: "E-mail copiado" })).toHaveAttribute("data-state", "copied");
    expect(screen.getByRole("status")).toHaveTextContent("E-mail copiado");
  });

  it("returns to the idle state after a short delay", async () => {
    mockClipboard(vi.fn().mockResolvedValue(undefined));
    render(<CopyEmailButton email={EMAIL} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copiar e-mail" }));
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByRole("button", { name: "Copiar e-mail" })).toHaveAttribute("data-state", "idle");
  });

  it("explains what to do when the clipboard rejects", async () => {
    mockClipboard(vi.fn().mockRejectedValue(new Error("denied")));
    render(<CopyEmailButton email={EMAIL} />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copiar e-mail" }));
    });

    expect(screen.getByRole("status")).toHaveTextContent(/Não consegui copiar/);
  });

  it("explains what to do when the clipboard API is missing", async () => {
    render(<CopyEmailButton email={EMAIL} />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copiar e-mail" }));
    });

    expect(screen.getByRole("status")).toHaveTextContent(/Não consegui copiar/);
  });
});
