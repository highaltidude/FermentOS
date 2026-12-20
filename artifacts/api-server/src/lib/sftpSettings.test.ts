import { describe, expect, it } from "vitest";
import { MASKED_PASSWORD, mergeSftpConfig } from "./sftpSettings";

const stored = { host: "nas.local", port: 2222, username: "pi", password: "s3cret", remotePath: "/backups", prefix: "fermentos" };

describe("mergeSftpConfig", () => {
  it("keeps the stored settings when the request names none", () => {
    expect(mergeSftpConfig(stored, undefined)).toEqual(stored);
    expect(mergeSftpConfig(stored, {})).toEqual(stored);
  });

  it("uses the fields the request names", () => {
    expect(mergeSftpConfig(stored, { host: "10.0.0.5", port: 22, username: "brew" })).toEqual({
      ...stored, host: "10.0.0.5", port: 22, username: "brew",
    });
  });

  it("keeps the stored password for a blank or masked one", () => {
    expect(mergeSftpConfig(stored, { password: "" }).password).toBe("s3cret");
    expect(mergeSftpConfig(stored, { password: MASKED_PASSWORD }).password).toBe("s3cret");
    expect(mergeSftpConfig(stored, { password: "new-pass" }).password).toBe("new-pass");
  });

  it("fills in defaults when nothing is stored", () => {
    expect(mergeSftpConfig({}, undefined)).toEqual({ host: "", port: 22, username: "", password: "", remotePath: "", prefix: "fermentos" });
  });
});
