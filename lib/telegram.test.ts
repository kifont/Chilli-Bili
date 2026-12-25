import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { telegramFromEnv } from "./telegram";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock.mockReset());
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:test");
  vi.stubEnv("TELEGRAM_CHAT_ID", "-100");
  vi.stubEnv("TELEGRAM_API_URL", "http://telegram.test");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("is off until both keys are set", () => {
  vi.stubEnv("TELEGRAM_CHAT_ID", " ");
  expect(telegramFromEnv()).toBeNull();
});

it("posts HTML to the chat", async () => {
  fetchMock.mockResolvedValue(Response.json({ ok: true }));
  expect(await telegramFromEnv()!("<b>1</b>")).toBe("sent");
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe("http://telegram.test/bot123:test/sendMessage");
  expect(JSON.parse(init!.body as string)).toMatchObject({ chat_id: "-100", text: "<b>1</b>", parse_mode: "HTML" });
});

it("tells a refusal from silence and keeps the token out of the log", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const send = telegramFromEnv()!;
  fetchMock.mockResolvedValueOnce(Response.json({ ok: false, description: "Bad Request: chat not found" }, { status: 400 }));
  expect(await send("x")).toBe("rejected");
  fetchMock.mockResolvedValueOnce(new Response("<html>", { status: 502 }));
  expect(await send("x")).toBe("unknown");
  fetchMock.mockRejectedValueOnce(new TypeError("http://telegram.test/bot123:test/sendMessage failed"));
  expect(await send("x")).toBe("unknown");
  expect(log.mock.calls.flat().join("\n")).toContain("chat not found");
  expect(log.mock.calls.flat().join("\n")).not.toContain("123:test");
});
