
class DiscountEngine {
  constructor() {
    this.coupons = new Map();
    this.discountStrategies = this.initializeStrategies();
  }

  initializeStrategies() {
    return {
      percentage: (cart, config) => {
        const { cartTotal } = this.calculateCartTotals(cart);
        if (cartTotal < config.minCartValue) {
          return { success: false, message: `Cart total below ₹${config.minCartValue}` };
        }
        const discount = Math.min(cartTotal * (config.percentage / 100), config.maxDiscount || Infinity);
        return {
          success: true,
          discount,
          message: `${config.percentage}% off${config.maxDiscount ? ` (max ₹${config.maxDiscount})` : ''}`
        };
      },

      flat: (cart, config) => {
        const { cartTotal } = this.calculateCartTotals(cart);
        if (cartTotal < config.minCartValue) {
          return { success: false, message: `Cart total below ₹${config.minCartValue}` };
        }
        return {
          success: true,
          discount: config.amount,
          message: `Flat ₹${config.amount} off`
        };
      },

      categoryPercentage: (cart, config) => {
        const totals = this.calculateCartTotals(cart);
        const categoryTotal = totals[`${config.category}Subtotal`] || 0;
        
        if (categoryTotal < config.minCategoryValue) {
          return { 
            success: false, 
            message: `${config.category} subtotal below ₹${config.minCategoryValue}` 
          };
        }
        
        const discount = categoryTotal * (config.percentage / 100);
        return {
          success: true,
          discount,
          message: `${config.percentage}% off on ${config.category}`
        };
      },

      bogo: (cart, config) => {
        const categoryItems = cart.filter(i => i.category === config.category);
        const totalQty = categoryItems.reduce((sum, i) => sum + i.quantity, 0);
        
        if (totalQty < config.minQuantity) {
          return { 
            success: false, 
            message: `Need at least ${config.minQuantity} ${config.category} items for BOGO` 
          };
        }
        
        const prices = categoryItems.map(i => i.price);
        let discount = 0;
        
        if (config.target === 'cheapest') {
          discount = Math.min(...prices);
        } else if (config.target === 'expensive') {
          discount = Math.max(...prices);
        }
        
        return {
          success: true,
          discount,
          message: `${config.target === 'cheapest' ? 'Cheapest' : 'Most expensive'} ${config.category} item free`
        };
      },

      buyXGetY: (cart, config) => {
        const categoryItems = cart.filter(i => i.category === config.category);
        const totalQty = categoryItems.reduce((sum, i) => sum + i.quantity, 0);
        
        if (totalQty < config.buyQuantity + config.getQuantity) {
          return { 
            success: false, 
            message: `Need to buy ${config.buyQuantity} to get ${config.getQuantity} free` 
          };
        }
        
        const sortedPrices = categoryItems
          .map(i => i.price)
          .sort((a, b) => a - b);
        
        const discount = sortedPrices.slice(0, config.getQuantity).reduce((sum, p) => sum + p, 0);
        
        return {
          success: true,
          discount,
          message: `Buy ${config.buyQuantity} get ${config.getQuantity} free on ${config.category}`
        };
      },

      tiered: (cart, config) => {
        const { cartTotal } = this.calculateCartTotals(cart);
        
        const sortedTiers = config.tiers.sort((a, b) => b.threshold - a.threshold);
        
        const tier = sortedTiers.find(t => cartTotal >= t.threshold);
        
        if (!tier) {
          return { 
            success: false, 
            message: `Cart total below ₹${Math.min(...config.tiers.map(t => t.threshold))}` 
          };
        }
        
        const discount = tier.type === 'percentage' 
          ? Math.min(cartTotal * (tier.value / 100), tier.maxDiscount || Infinity)
          : tier.value;
        
        return {
          success: true,
          discount,
          message: `Tier discount: ${tier.type === 'percentage' ? `${tier.value}%` : `₹${tier.value}`} off`
        };
      }
    };
  }

  calculateCartTotals(cart) {
    const totals = { cartTotal: 0 };
    
    for (const item of cart) {
      const itemTotal = item.price * item.quantity;
      const categoryKey = `${item.category}Subtotal`;
      totals[categoryKey] = (totals[categoryKey] || 0) + itemTotal;
      totals.cartTotal += itemTotal;
    }
    
    return totals;
  }

  addCoupon(code, type, config) {
    if (!this.discountStrategies[type]) {
      throw new Error(`Invalid discount type: ${type}`);
    }
    
    this.coupons.set(code, { type, config });
    return this;
  }

  removeCoupon(code) {
    return this.coupons.delete(code);
  }

  getAllCoupons() {
    return Array.from(this.coupons.entries()).map(([code, data]) => ({
      code,
      ...data
    }));
  }

  evaluateSingleCoupon(cart, couponCode) {
    const coupon = this.coupons.get(couponCode);
    
    if (!coupon) {
      return { success: false, message: "Invalid coupon code" };
    }
    
    const strategy = this.discountStrategies[coupon.type];
    const result = strategy(cart, coupon.config);
    
    if (!result.success) {
      return result;
    }
    
    const totals = this.calculateCartTotals(cart);
    const finalTotal = totals.cartTotal - result.discount;
    
    return {
      success: true,
      couponCode,
      cartTotal: totals.cartTotal,
      discount: result.discount,
      finalTotal,
      breakdown: totals,
      message: `${couponCode} applied successfully (${result.message})`
    };
  }

  findBestCoupon(cart) {
    let bestResult = { discount: 0, finalTotal: Infinity, success: false };
    
    for (const [code] of this.coupons) {
      const result = this.evaluateSingleCoupon(cart, code);
      if (result.success && result.discount > bestResult.discount) {
        bestResult = result;
      }
    }
    
    if (!bestResult.success) {
      return { success: false, message: "No applicable coupons" };
    }
    
    return bestResult;
  }
}

const engine = new DiscountEngine();

engine
  .addCoupon('PERCENT10', 'percentage', {
    percentage: 10,
    maxDiscount: 200,
    minCartValue: 1000
  })
  .addCoupon('FLAT150', 'flat', {
    amount: 150,
    minCartValue: 800
  })
  .addCoupon('CLOTHES20', 'categoryPercentage', {
    category: 'clothes',
    percentage: 20,
    minCategoryValue: 1000
  })
  .addCoupon('BOGO-CHEAPEST-CLOTHES', 'bogo', {
    category: 'clothes',
    target: 'cheapest',
    minQuantity: 2
  })
  .addCoupon('ELECTRONICS15', 'categoryPercentage', {
    category: 'electronics',
    percentage: 15,
    minCategoryValue: 1500
  })
  .addCoupon('MEGA-SALE', 'tiered', {
    tiers: [
      { threshold: 5000, type: 'percentage', value: 25, maxDiscount: 1000 },
      { threshold: 3000, type: 'percentage', value: 15, maxDiscount: 500 },
      { threshold: 1500, type: 'flat', value: 200 }
    ]
  })
  .addCoupon('BUY2GET1', 'buyXGetY', {
    category: 'clothes',
    buyQuantity: 2,
    getQuantity: 1
  });

module.exports = {
  DiscountEngine,
  engine,
  calculateCartTotals: (cart) => engine.calculateCartTotals(cart),
  evaluateSingleCoupon: (cart, code) => engine.evaluateSingleCoupon(cart, code),
  findBestCoupon: (cart) => engine.findBestCoupon(cart),
  addCoupon: (code, type, config) => engine.addCoupon(code, type, config),
  removeCoupon: (code) => engine.removeCoupon(code),
  getAllCoupons: () => engine.getAllCoupons()
};