import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { personal } from "@/data/portfolio";
import Contact from "./Contact";

describe("Contact section", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("offers direct contact and no form when e-mail delivery is not configured", () => {
    vi.stubEnv("RESEND_API_KEY", "");

    render(<Contact />);

    expect(screen.queryByRole("button", { name: /enviar mensagem/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: personal.email })).toHaveAttribute("href", `mailto:${personal.email}`);
    expect(screen.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", personal.linkedin);
  });

  it("adds the contact form when e-mail delivery is configured", () => {
    vi.stubEnv("RESEND_API_KEY", "re_key");

    render(<Contact />);

    expect(screen.getByRole("button", { name: /enviar mensagem/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: personal.email })).toBeInTheDocument();
  });
});
