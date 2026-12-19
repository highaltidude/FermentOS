import { describe, it, expect } from "vitest";
import { photoExtension, uploadHeaders } from "./src/lib/uploads.js";

describe("photoExtension", () => {
  it("maps accepted image types to a server-chosen extension", () => {
    expect(photoExtension("image/jpeg")).toBe(".jpg");
    expect(photoExtension("image/PNG")).toBe(".png");
    expect(photoExtension("image/webp")).toBe(".webp");
    expect(photoExtension("image/gif")).toBe(".gif");
    expect(photoExtension("image/heic")).toBe(".heic");
  });

  it("refuses anything that could be served as a page", () => {
    expect(photoExtension("text/html")).toBeNull();
    expect(photoExtension("image/svg+xml")).toBeNull();
    expect(photoExtension("application/octet-stream")).toBeNull();
    expect(photoExtension("")).toBeNull();
  });
});

describe("uploadHeaders", () => {
  it("serves images with nosniff only", () => {
    expect(uploadHeaders("session-1.jpg")).toEqual({ "X-Content-Type-Options": "nosniff" });
    expect(uploadHeaders("session-1.JPEG")).toEqual({ "X-Content-Type-Options": "nosniff" });
  });

  it("hands anything else over as a download", () => {
    for (const name of ["session-1.html", "session-1.svg", "session-1", "/x/session-1.htm"]) {
      expect(uploadHeaders(name)).toEqual({
        "X-Content-Type-Options": "nosniff",
        "Content-Type": "application/octet-stream",
        "Content-Disposition": "attachment",
      });
    }
  });
});
