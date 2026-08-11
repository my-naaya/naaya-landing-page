import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn utility function", () => {
  it("returns an empty string when called with no arguments", () => {
    expect(cn()).toBe("");
  });

  it("concatenates simple class strings", () => {
    expect(cn("class1", "class2", "class3")).toBe("class1 class2 class3");
  });

  it("ignores falsy values", () => {
    expect(cn("class1", null, "class2", undefined, false, "", 0, "class3")).toBe("class1 class2 class3");
  });

  it("handles conditional object syntax", () => {
    expect(cn({ "bg-red-500": true, "text-white": false, "p-4": true })).toBe("bg-red-500 p-4");
  });

  it("handles arrays and nested arrays of classes", () => {
    expect(cn(["class1", "class2"], ["class3", ["class4", "class5"]])).toBe("class1 class2 class3 class4 class5");
  });

  it("resolves Tailwind CSS conflicts via twMerge", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
    expect(cn("px-2", "p-4")).toBe("p-4"); // Note: p-4 overrides px-2
    expect(cn("flex", "inline-flex")).toBe("inline-flex");
  });

  it("handles complex combinations of inputs", () => {
    expect(cn(
      "base-class",
      ["array-class", { "conditional-true": true, "conditional-false": false }],
      null,
      "p-2",
      "p-4"
    )).toBe("base-class array-class conditional-true p-4");
  });
});
