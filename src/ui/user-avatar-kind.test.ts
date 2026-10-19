import { describe, expect, it } from "vitest";
import { pickAvatarKind } from "./user-avatar-kind";

describe("pickAvatarKind", () => {
  it("usa a foto quando a URL existe", () => {
    expect(pickAvatarKind("/fotos/ana.png", "FEMALE")).toBe("photo");
  });

  it("desenha homem ou mulher só pelo gênero cadastrado", () => {
    expect(pickAvatarKind(null, "MALE")).toBe("male");
    expect(pickAvatarKind(null, "FEMALE")).toBe("female");
  });

  it("fica neutro sem gênero, mesmo que o nome sugira outro", () => {
    expect(pickAvatarKind(null, null)).toBe("neutral");
    expect(pickAvatarKind("", "UNSPECIFIED")).toBe("neutral");
    expect(pickAvatarKind(null, "OTHER")).toBe("neutral");
  });
});
