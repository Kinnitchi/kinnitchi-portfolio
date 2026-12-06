import { describe, expect, it } from "vitest";
import { buildContactEmail, HONEYPOT_FIELD, isHoneypotFilled, parseContact, singleLine } from "./contact";

const valid = {
  name: "  Ana Souza ",
  email: " ana@empresa.com.br ",
  message: "Preciso de um processo de compras no Fluig.",
};

describe("parseContact", () => {
  it("accepts a valid submission and trims every field", () => {
    const result = parseContact(valid);

    expect(result).toEqual({
      success: true,
      data: { name: "Ana Souza", email: "ana@empresa.com.br", message: "Preciso de um processo de compras no Fluig." },
    });
  });

  it("reports one message per invalid field", () => {
    const result = parseContact({ name: "A", email: "nao-e-email", message: "curta" });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors).toEqual({
      name: "Informe seu nome.",
      email: "Informe um e-mail válido.",
      message: "Conte um pouco mais (mínimo de 10 caracteres).",
    });
  });

  it("rejects fields that exceed their length limits", () => {
    const result = parseContact({ ...valid, name: "x".repeat(121), message: "y".repeat(5001) });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors.name).toMatch(/120/);
    expect(result.fieldErrors.message).toMatch(/5000/);
  });

  it("rejects non-object payloads", () => {
    expect(parseContact("texto").success).toBe(false);
    expect(parseContact(null).success).toBe(false);
  });

  it("ignores unknown fields instead of passing them through", () => {
    const result = parseContact({ ...valid, admin: true });

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data).not.toHaveProperty("admin");
  });
});

describe("isHoneypotFilled", () => {
  it("detects bots that fill the hidden field", () => {
    expect(isHoneypotFilled({ ...valid, [HONEYPOT_FIELD]: "https://spam.example" })).toBe(true);
  });

  it("treats missing, empty or whitespace honeypots as human", () => {
    expect(isHoneypotFilled(valid)).toBe(false);
    expect(isHoneypotFilled({ ...valid, [HONEYPOT_FIELD]: "   " })).toBe(false);
    expect(isHoneypotFilled("not an object")).toBe(false);
  });
});

describe("singleLine", () => {
  it("removes line breaks and collapses whitespace", () => {
    expect(singleLine("Ana\r\nBcc: spam@x.com\t  ok", 100)).toBe("Ana Bcc: spam@x.com ok");
  });

  it("truncates to the maximum length", () => {
    expect(singleLine("abcdefghij", 4)).toBe("abcd");
  });
});

describe("buildContactEmail", () => {
  const input = { name: "Ana\nSouza", email: "ana@empresa.com.br", message: "Linha 1\nLinha 2" };
  const config = { from: "Portfólio <onboarding@resend.dev>", to: "igor.kinnitchi@gmail.com" };

  it("addresses the email to the owner and replies to the visitor", () => {
    const email = buildContactEmail(input, config);

    expect(email.from).toBe(config.from);
    expect(email.to).toEqual([config.to]);
    expect(email.reply_to).toBe("ana@empresa.com.br");
  });

  it("builds a single-line subject that cannot inject headers", () => {
    expect(buildContactEmail(input, config).subject).toBe("Portfólio — Ana Souza");
  });

  it("sends plain text containing the visitor's details and message", () => {
    const { text } = buildContactEmail(input, config);

    expect(text).toContain("Nome: Ana Souza");
    expect(text).toContain("E-mail: ana@empresa.com.br");
    expect(text).toContain("Linha 1\nLinha 2");
  });

  it("does not mutate its input", () => {
    const snapshot = JSON.stringify(input);

    buildContactEmail(input, config);

    expect(JSON.stringify(input)).toBe(snapshot);
  });
});
