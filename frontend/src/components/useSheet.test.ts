import { expect, it } from "vitest";
import { settle } from "./useSheet";

it("settles on the nearest stop, or the next one along after a flick", () => {
  expect(settle(120, 0, 800)).toBe("peek");
  expect(settle(350, 0, 800)).toBe("half");
  expect(settle(690, 0, 800)).toBe("full");
  expect(settle(100, 1, 800)).toBe("half");
  expect(settle(400, 1, 800)).toBe("full");
  expect(settle(370, -1, 800)).toBe("peek");
  expect(settle(704, 1, 800)).toBe("full");
  expect(settle(72, -1, 800)).toBe("peek");
});
