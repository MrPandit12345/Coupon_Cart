const { 
  evaluateSingleCoupon, 
  findBestCoupon, 
  addCoupon, 
  removeCoupon, 
  getAllCoupons,
  calculateCartTotals 
} = require("./discount");

const cart = [
  { id: 1, name: "T-Shirt", category: "clothes", price: 500, quantity: 2 },
  { id: 2, name: "Jeans", category: "clothes", price: 1200, quantity: 1 },
  { id: 3, name: "Headphones", category: "electronics", price: 2000, quantity: 1 },
];

console.log("\nCART SUMMARY");
console.log("=".repeat(60));
cart.forEach(item => {
  const itemTotal = item.price * item.quantity;
  console.log(`${item.name} (${item.category}) - Rs.${item.price} x ${item.quantity} = Rs.${itemTotal}`);
});
const totals = calculateCartTotals(cart);
console.log(`\nTotal: Rs.${totals.cartTotal}`);
console.log("=".repeat(60));

console.log("\nTESTING COUPONS");
console.log("=".repeat(60));

console.log("\n1. PERCENT10:");
console.log(evaluateSingleCoupon(cart, "PERCENT10"));

console.log("\n2. FLAT150:");
console.log(evaluateSingleCoupon(cart, "FLAT150"));

console.log("\n3. CLOTHES20:");
console.log(evaluateSingleCoupon(cart, "CLOTHES20"));

console.log("\n4. BOGO-CHEAPEST-CLOTHES:");
console.log(evaluateSingleCoupon(cart, "BOGO-CHEAPEST-CLOTHES"));

console.log("\n5. ELECTRONICS15:");
console.log(evaluateSingleCoupon(cart, "ELECTRONICS15"));

console.log("\n6. MEGA-SALE:");
console.log(evaluateSingleCoupon(cart, "MEGA-SALE"));

console.log("\n7. BUY2GET1:");
console.log(evaluateSingleCoupon(cart, "BUY2GET1"));

console.log("\n\nAUTO MODE - FINDING BEST COUPON");
console.log("=".repeat(60));
console.log("Best Deal:", findBestCoupon(cart));

console.log("\n\nADDING CUSTOM COUPON");
console.log("=".repeat(60));
addCoupon('NEWYEAR50', 'percentage', {
  percentage: 50,
  maxDiscount: 1500,
  minCartValue: 3000
});
console.log("Added: NEWYEAR50 (50% off, max Rs.1500, min cart Rs.3000)");

console.log("\n8. NEWYEAR50:");
console.log(evaluateSingleCoupon(cart, "NEWYEAR50"));

console.log("\n\nALL ACTIVE COUPONS");
console.log("=".repeat(60));
const allCoupons = getAllCoupons();
allCoupons.forEach((coupon, index) => {
  console.log(`${index + 1}. ${coupon.code} (${coupon.type})`);
});

console.log("\n\nREMOVING COUPON");
console.log("=".repeat(60));
const removed = removeCoupon("FLAT150");
console.log(removed ? "Removed FLAT150 successfully" : "Failed to remove FLAT150");

console.log("\nUpdated Coupon List:");
const updatedCoupons = getAllCoupons();
updatedCoupons.forEach((coupon, index) => {
  console.log(`${index + 1}. ${coupon.code} (${coupon.type})`);
});

console.log("\n");

module.exports = {
  evaluateSingleCoupon,
  findBestCoupon,
  addCoupon,
  removeCoupon,
  getAllCoupons,
  calculateCartTotals
};