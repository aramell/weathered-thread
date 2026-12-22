import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseInventory } from "./etsy-inventory";

describe("parseInventory", () => {
  it("skips deleted products and zeroes a disabled offering", () => {
    const body = {
      products: [
        { product_id: 1, is_deleted: true, offerings: [] },
        {
          product_id: 2,
          property_values: [],
          offerings: [{ quantity: 9, is_enabled: false, price: { amount: 100, divisor: 100, currency_code: "USD" } }],
        },
      ],
    };
    const parsed = parseInventory(body, "x");
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].quantity, 0);
    assert.equal(parsed[0].enabled, false, "the on/off switch is kept apart from the stock count");
  });

  it("leaves `enabled` off a combination that is on, even at zero stock (made to order)", () => {
    const [parsed] = parseInventory(
      { products: [{ product_id: 1, property_values: [], offerings: [{ quantity: 0, is_enabled: true, price: { amount: 100, divisor: 100, currency_code: "USD" } }] }] },
      "x",
    );
    assert.equal(parsed.quantity, 0);
    assert.equal("enabled" in parsed, false);
  });

  it("keeps Etsy's property and value ids in variation order, or none if any is missing", () => {
    const offering = [{ quantity: 1, price: { amount: 100, divisor: 100, currency_code: "USD" } }];
    const parsed = parseInventory(
      {
        products: [
          {
            product_id: 1,
            property_values: [
              { property_id: 100, property_name: "Style", values: ["Tee"], value_ids: [11] },
              { property_id: 200, property_name: "Size", values: ["M"], value_ids: [22] },
            ],
            offerings: offering,
          },
          {
            product_id: 2,
            property_values: [{ property_id: 100, property_name: "Style", values: ["Tee"], value_ids: [] }],
            offerings: offering,
          },
        ],
      },
      "x",
    );
    assert.deepEqual(parsed[0].optionIds, [
      { propertyId: 100, valueId: 11 },
      { propertyId: 200, valueId: 22 },
    ]);
    assert.equal(parsed[1].optionIds, undefined);
  });
});
