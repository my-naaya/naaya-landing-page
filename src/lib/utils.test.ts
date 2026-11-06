import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn utility function", () => {
  describe("basic functionality", () => {
    it("returns an empty string when called with no arguments", () => {
      expect(cn()).toBe("");
    });

    it("concatenates simple class strings", () => {
      expect(cn("class1", "class2", "class3")).toBe("class1 class2 class3");
    });

    it("ignores falsy values including null, undefined, false, empty strings, and zero", () => {
      expect(cn("class1", null, "class2", undefined, false, "", 0, "class3")).toBe("class1 class2 class3");
    });

    it("handles multiple empty arguments or purely falsy inputs gracefully", () => {
      expect(cn(null, undefined, false, "", 0)).toBe("");
    });
  });

  describe("objects and arrays handling", () => {
    it("handles conditional object syntax", () => {
      expect(cn({ "bg-red-500": true, "text-white": false, "p-4": true })).toBe("bg-red-500 p-4");
    });

    it("handles nested arrays and deeply nested arrays of classes", () => {
      expect(cn(["class1", "class2"], ["class3", ["class4", ["class5", "class6"]]])).toBe(
        "class1 class2 class3 class4 class5 class6"
      );
    });

    it("handles array with objects containing conditional classes", () => {
      expect(cn(["btn", { "btn-active": true, "btn-disabled": false }])).toBe("btn btn-active");
    });
  });

  describe("whitespace handling", () => {
    it("trims and collapses extraneous whitespace within and across class strings", () => {
      expect(cn("  class1   class2  ", "   class3  ")).toBe("class1 class2 class3");
    });

    it("handles newlines and tab characters properly", () => {
      expect(cn("class1\n\tclass2", "\nclass3")).toBe("class1 class2 class3");
    });
  });

  describe("Tailwind CSS conflict resolution (twMerge)", () => {
    it("resolves basic utility conflicts prioritizing later classes", () => {
      expect(cn("p-2", "p-4")).toBe("p-4");
      expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
      expect(cn("flex", "inline-flex")).toBe("inline-flex");
    });

    it("resolves directional conflicts (e.g. shorthand vs specific sides)", () => {
      expect(cn("px-2", "p-4")).toBe("p-4");
      expect(cn("p-4", "px-2")).toBe("p-4 px-2");
      expect(cn("pl-4", "p-2")).toBe("p-2");
    });

    it("resolves arbitrary Tailwind values against standard and other arbitrary values", () => {
      expect(cn("p-4", "p-[10px]")).toBe("p-[10px]");
      expect(cn("p-[10px]", "p-[20px]")).toBe("p-[20px]");
      expect(cn("bg-[#123456]", "bg-[#654321]")).toBe("bg-[#654321]");
      expect(cn("w-1/2", "w-[300px]")).toBe("w-[300px]");
    });

    it("resolves conflicts with variants and pseudo-classes", () => {
      expect(cn("hover:bg-red-500", "hover:bg-blue-500")).toBe("hover:bg-blue-500");
      expect(cn("focus:ring-2", "focus:ring-4")).toBe("focus:ring-4");
      expect(cn("hover:p-2", "p-4", "hover:p-6")).toBe("p-4 hover:p-6");
      expect(cn("dark:text-white", "dark:text-gray-200")).toBe("dark:text-gray-200");
    });

    it("resolves responsive variant conflicts without affecting different breakpoints", () => {
      expect(cn("md:p-2", "md:p-4")).toBe("md:p-4");
      expect(cn("sm:p-2", "md:p-4", "lg:p-6")).toBe("sm:p-2 md:p-4 lg:p-6");
      expect(cn("sm:p-2", "sm:p-4", "md:p-6")).toBe("sm:p-4 md:p-6");
      expect(cn("md:hover:text-red-500", "md:hover:text-blue-500")).toBe("md:hover:text-blue-500");
    });
  });

  describe("complex combinations", () => {
    it("handles complex combinations of nested arrays, objects, falsy values, and Tailwind conflicts", () => {
      expect(
        cn(
          "base-class text-sm",
          ["array-class", { "conditional-true": true, "conditional-false": false }],
          null,
          undefined,
          false,
          "text-base",
          "p-2",
          ["p-4", { "p-6": true }]
        )
      ).toBe("base-class array-class conditional-true text-base p-6");
    });
  });
});
