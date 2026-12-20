import { describe, it, expect } from "vitest";
import { errorResponse } from "./src/middlewares/errorHandler.js";

// The shape body-parser's errors take.
function httpError(status: number, message: string, expose: boolean) {
  return Object.assign(new Error(message), { status, statusCode: status, expose });
}

describe("errorResponse", () => {
  it("keeps body-parser's message for a malformed JSON body in production", () => {
    const err = httpError(400, "Unexpected token } in JSON at position 9", true);
    expect(errorResponse(err, true)).toEqual({ status: 400, message: "Unexpected token } in JSON at position 9" });
  });

  it("keeps the message for an oversized body in production", () => {
    expect(errorResponse(httpError(413, "request entity too large", true), true)).toEqual({
      status: 413,
      message: "request entity too large",
    });
  });

  it("hides a server fault's message, in production or not", () => {
    const err = Object.assign(new Error("relation \"x\" does not exist"), { status: 500 });
    expect(errorResponse(err, true)).toEqual({ status: 500, message: "Internal server error" });
    expect(errorResponse(err, false)).toEqual({ status: 500, message: "Internal server error" });
    expect(errorResponse(new Error("boom"), true)).toEqual({ status: 500, message: "Internal server error" });
  });

  it("answers a client error not marked safe with the status text in production", () => {
    expect(errorResponse(httpError(403, "secret detail", false), true)).toEqual({ status: 403, message: "Forbidden" });
    expect(errorResponse(httpError(403, "secret detail", false), false)).toEqual({ status: 403, message: "secret detail" });
  });

  it("treats a missing or out-of-range status as 500", () => {
    expect(errorResponse({ status: 200, message: "odd" }, false).status).toBe(500);
    expect(errorResponse({ status: 302, message: "odd" }, false).status).toBe(500);
    expect(errorResponse(null, true)).toEqual({ status: 500, message: "Internal server error" });
  });
});
