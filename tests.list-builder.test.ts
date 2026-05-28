import { describe, it, expect } from "vitest";
import { naturalSort } from "./list-builder";

describe("naturalSort", () => {
  it("sorts numeric parts naturally", () => {
    const arr = ["img2.jpg", "img10.jpg", "img1.jpg"];
    expect(naturalSort(arr)).toEqual(["img1.jpg", "img2.jpg", "img10.jpg"]);
  });
});
