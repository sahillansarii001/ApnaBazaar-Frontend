export const stitchImages = {
  brandLogo: require('../assets/images/apna-bazaar-logo.png'),
  promoGroupBuying: require('../assets/images/promo-group-buying.jpg'),
  basmatiRice: require('../assets/images/product-basmati-rice.jpg'),
  attaFlour: require('../assets/images/product-atta-flour.jpg'),
  cookingOil: require('../assets/images/product-cooking-oil.jpg'),
  amulMilk: require('../assets/images/product-amul-milk.jpg'),
  brownEggs: require('../assets/images/product-brown-eggs.jpg'),
  freshTomatoes: require('../assets/images/product-fresh-tomatoes.jpg'),
  sharmaGrocery: require('../assets/images/shop-sharma-grocery.jpg'),
  deliveryPartnerVikram: require('../assets/images/delivery-partner-vikram.jpg'),
  indiranagarRouteMap: require('../assets/images/map-indiranagar-route.jpg'),
  greenHeightsBuilding: require('../assets/images/building-green-heights.jpg'),
} as const;

export type StitchImageKey = keyof typeof stitchImages;
