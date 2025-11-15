# CouponCraft

A dynamic discount engine for e-commerce applications. Add, remove, and configure coupon codes without modifying core logic.

## Features

- Dynamic coupon management at runtime
- Multiple discount strategies (percentage, flat, category-specific, BOGO, tiered, Buy X Get Y)
- Automatic best coupon finder
- Unlimited product categories support
- Zero dependencies

## Installation

```bash
npm install
```

## API Reference

### `addCoupon(code, type, config)`
Add a new coupon dynamically.

### `removeCoupon(code)`
Remove an existing coupon.

### `getAllCoupons()`
Get all active coupons.

### `evaluateSingleCoupon(cart, couponCode)`
Apply a specific coupon to the cart.

### `findBestCoupon(cart)`
Find the coupon with maximum discount.

### `calculateCartTotals(cart)`
Calculate cart totals by category.

## Cart Item Structure

```javascript
{
  name: String,        // Product name
  price: Number,       // Unit price
  quantity: Number,    // Quantity
  category: String     // Product category
}
```

## Examples

### Basic Usage
```javascript
const cart = [
  { name: "Shirt", price: 600, quantity: 2, category: "clothes" }
];

const result = evaluateSingleCoupon(cart, "PERCENT10");
console.log(result);
```

### Finding Best Coupon
```javascript
const cart = [
  { name: "Jacket", price: 2000, quantity: 1, category: "clothes" },
  { name: "Watch", price: 3000, quantity: 1, category: "accessories" }
];

const bestDeal = findBestCoupon(cart);
console.log(`Best: ${bestDeal.couponCode}, Save: Rs.${bestDeal.discount}`);
```

### Managing Coupons
```javascript
// Add new coupon
addCoupon('MONSOON', 'flat', {
  amount: 300,
  minCartValue: 1200
});

// Remove old coupon
removeCoupon('SUMMER-SALE');

// List all coupons
const coupons = getAllCoupons();
```

## Default Coupons

| Code | Type | Description |
|------|------|-------------|
| PERCENT10 | Percentage | 10% off (max Rs.200) |
| FLAT150 | Flat | Rs.150 off |
| CLOTHES20 | Category | 20% off clothes |
| BOGO-CHEAPEST-CLOTHES | BOGO | Cheapest item free |
| ELECTRONICS15 | Category | 15% off electronics |
| MEGA-SALE | Tiered | Tiered discount |
| BUY2GET1 | Buy X Get Y | Buy 2 get 1 free |

## Running the Demo

```bash
node index.js
```