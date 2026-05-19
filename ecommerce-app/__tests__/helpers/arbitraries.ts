/**
 * Shared fast-check arbitraries for property-based tests.
 *
 * These generators produce valid instances of the core domain types
 * (IProduct, ICartItem, IShippingAddress) and intentionally-invalid
 * shipping form data used by checkout validation tests.
 */

import * as fc from 'fast-check';
import type { IProduct, ICartItem, IShippingAddress } from '@/types/index';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** ISO-8601 date string arbitrary (past dates only). */
const isoDateArb = fc
  .date({ min: new Date('2020-01-01'), max: new Date() })
  .map((d) => d.toISOString());

/** MongoDB-style ObjectId string (24 hex chars). */
const objectIdArb = fc.stringMatching(/^[0-9a-f]{24}$/);

/** Non-empty string with printable ASCII characters. */
const nonEmptyStringArb = fc.string({ minLength: 1, maxLength: 80 }).filter(
  (s) => s.trim().length > 0
);

/** URL-like image path arbitrary. */
const imageUrlArb = fc
  .tuple(
    fc.constantFrom('https://res.cloudinary.com', 'https://example.com'),
    fc.stringMatching(/^[0-9a-f]{8,16}$/)
  )
  .map(([base, id]) => `${base}/images/${id}.jpg`);

// ---------------------------------------------------------------------------
// productArb
// ---------------------------------------------------------------------------

/**
 * Generates a valid IProduct object.
 *
 * - `_id`: 24-char hex string
 * - `title`: non-empty string (≤80 chars)
 * - `description`: non-empty string (≤200 chars)
 * - `price`: positive float (0.01 – 9999.99)
 * - `category`: one of a fixed set of realistic categories
 * - `images`: array of 1–4 image URLs
 * - `stock`: non-negative integer (0 – 200)
 * - `createdAt`: ISO-8601 date string
 */
export const productArb: fc.Arbitrary<IProduct> = fc.record({
  _id: objectIdArb,
  title: nonEmptyStringArb,
  description: fc.string({ minLength: 1, maxLength: 200 }).filter(
    (s) => s.trim().length > 0
  ),
  price: fc.float({ min: Math.fround(0.01), max: Math.fround(9999.99), noNaN: true }).map(
    (n) => Math.round(n * 100) / 100
  ),
  category: fc.constantFrom(
    'Electronics',
    'Clothing',
    'Books',
    'Home & Garden',
    'Sports',
    'Toys',
    'Beauty',
    'Automotive'
  ),
  images: fc.array(imageUrlArb, { minLength: 1, maxLength: 4 }),
  stock: fc.integer({ min: 0, max: 200 }),
  createdAt: isoDateArb,
});

// ---------------------------------------------------------------------------
// cartItemArb
// ---------------------------------------------------------------------------

/**
 * Generates a valid ICartItem object.
 *
 * - `productId`: a full IProduct (as stored in populated cart items)
 * - `quantity`: positive integer (1 – 50)
 */
export const cartItemArb: fc.Arbitrary<ICartItem> = fc.record({
  productId: productArb,
  quantity: fc.integer({ min: 1, max: 50 }),
});

// ---------------------------------------------------------------------------
// shippingFormArb
// ---------------------------------------------------------------------------

/**
 * Generates a *valid* IShippingAddress (all required fields populated).
 *
 * - `fullName`: 2–60 chars
 * - `address`: 5–100 chars
 * - `city`: 2–50 chars
 * - `postalCode`: 3–10 alphanumeric chars
 * - `country`: 2–50 chars
 * - `phone`: 7–15 digit string
 */
export const shippingFormArb: fc.Arbitrary<IShippingAddress> = fc.record({
  fullName: fc
    .string({ minLength: 2, maxLength: 60 })
    .filter((s) => s.trim().length >= 2),
  address: fc
    .string({ minLength: 5, maxLength: 100 })
    .filter((s) => s.trim().length >= 5),
  city: fc
    .string({ minLength: 2, maxLength: 50 })
    .filter((s) => s.trim().length >= 2),
  postalCode: fc.stringMatching(/^[A-Za-z0-9]{3,10}$/),
  country: fc
    .string({ minLength: 2, maxLength: 50 })
    .filter((s) => s.trim().length >= 2),
  phone: fc.stringMatching(/^\d{7,15}$/),
});

// ---------------------------------------------------------------------------
// invalidFormArb
// ---------------------------------------------------------------------------

/**
 * Generates an IShippingAddress where at least one required field is empty
 * or blank, ensuring the checkout `validate()` function returns `false`.
 *
 * Strategy: start with a valid form, then blank out one or more fields.
 */
export const invalidFormArb: fc.Arbitrary<IShippingAddress> = fc
  .tuple(
    shippingFormArb,
    // Pick a non-empty subset of field names to blank out
    fc.subarray(
      ['fullName', 'address', 'city', 'postalCode', 'country', 'phone'] as const,
      { minLength: 1 }
    )
  )
  .map(([form, fieldsToBlank]) => {
    const invalidForm = { ...form };
    for (const field of fieldsToBlank) {
      (invalidForm as Record<string, string>)[field] = '';
    }
    return invalidForm;
  });
