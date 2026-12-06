import assert from "node:assert/strict";
import test from "node:test";
import { parse75MallPriceHtml } from "./mall75.js";

test("keeps the thousands group in 3,199<sup>90</sup>", () => {
  assert.equal(parse75MallPriceHtml("3,199<sup>90</sup>"), 3199.9);
  assert.equal(parse75MallPriceHtml("3&nbsp;199<sup>90</sup>"), 3199.9);
  assert.equal(parse75MallPriceHtml("114<sup>90</sup>"), 114.9);
});
