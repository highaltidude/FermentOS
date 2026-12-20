import { describe, it, expect } from "vitest";
import { withoutToken } from "./src/lib/sensorPayload.js";

describe("withoutToken", () => {
  it("drops the iSpindel token in either spelling and keeps everything else", () => {
    const payload = { name: "iSpindel000", token: "s3cret", Token: "s3cret", gravity: 1.05, angle: 40 };
    expect(withoutToken(payload)).toEqual({ name: "iSpindel000", gravity: 1.05, angle: 40 });
  });

  it("does not change the object it was given", () => {
    const payload = { token: "s3cret", gravity: 1.05 };
    withoutToken(payload);
    expect(payload.token).toBe("s3cret");
  });

  it("leaves values that aren't plain objects alone", () => {
    expect(withoutToken(null)).toBeNull();
    expect(withoutToken(undefined)).toBeUndefined();
    expect(withoutToken("token")).toBe("token");
    expect(withoutToken([1, 2])).toEqual([1, 2]);
  });
});
