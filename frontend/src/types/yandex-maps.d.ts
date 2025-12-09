// Type definitions for Yandex Maps API
export {};

declare global {
  interface Window {
    ymaps: any;
    handleRestaurantSelect: (restaurantId: string) => void;
  }
}