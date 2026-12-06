import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactForm from "./ContactForm";

function respond(status: number, body: unknown) {
  return vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Nome"), "Ana Souza");
  await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
  await user.type(screen.getByLabelText("Mensagem"), "Preciso de um processo de compras no Fluig.");
}

describe("ContactForm", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders labelled fields and hides the honeypot from people and assistive tech", () => {
    const { container } = render(<ContactForm />);

    expect(screen.getByLabelText("Nome")).toBeRequired();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Mensagem")).toBeRequired();
    const honeypot = container.querySelector('input[name="website"]');
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot?.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("validates on the client before calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Nome")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Informe seu nome.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toHaveFocus();
  });

  it("clears a field error as soon as the value becomes valid", async () => {
    vi.stubGlobal("fetch", vi.fn());
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    await user.type(screen.getByLabelText("Nome"), "Ana");

    expect(screen.queryByText("Informe seu nome.")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).not.toHaveAttribute("aria-invalid");
  });

  it("submits the message, confirms it and resets the form", async () => {
    const fetchMock = respond(200, { success: true, error: null });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/Mensagem enviada/));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/contact");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      name: "Ana Souza",
      email: "ana@empresa.com.br",
      message: "Preciso de um processo de compras no Fluig.",
      website: "",
    });
    expect(screen.getByLabelText("Nome")).toHaveValue("");
  });

  it("shows server-side field errors next to the fields", async () => {
    vi.stubGlobal(
      "fetch",
      respond(422, {
        success: false,
        error: "Revise os campos destacados.",
        fieldErrors: { email: "Informe um e-mail válido." },
      }),
    );
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    await waitFor(() => expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription("Informe um e-mail válido.");
    expect(screen.getByRole("alert")).toHaveTextContent("Revise os campos destacados.");
  });

  it("shows the server's error message when sending fails", async () => {
    vi.stubGlobal("fetch", respond(502, { success: false, error: "Não consegui enviar agora." }));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Não consegui enviar agora."));
    expect(screen.getByLabelText("Nome")).toHaveValue("Ana Souza");
  });

  it("clears the send error as soon as the visitor edits the form again", async () => {
    vi.stubGlobal("fetch", respond(502, { success: false, error: "Não consegui enviar agora." }));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Não consegui enviar agora."));

    await user.type(screen.getByLabelText("Mensagem"), " Obrigada!");

    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });

  it("falls back to a helpful message when the network fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("igor.kinnitchi@gmail.com"));
  });

  it("disables the button and announces progress while sending", async () => {
    let resolveFetch: (value: Response) => void = () => {};
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise<Response>((resolve) => (resolveFetch = resolve))));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    const button = screen.getByRole("button", { name: /enviando/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("data-state", "submitting");
    resolveFetch(new Response(JSON.stringify({ success: true, error: null }), { status: 200 }));
    await waitFor(() => expect(screen.getByRole("button", { name: /mensagem enviada/i })).toBeEnabled());
  });
});
