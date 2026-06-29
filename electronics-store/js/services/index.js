import { createApiClient } from '../api/index.js';
import { getAppState } from '../state/index.js';
import { storageManager } from '../storage/index.js';
import { ProductService } from './ProductService.js';
import { CartService } from './CartService.js';
import { WishlistService } from './WishlistService.js';
import { AuthService } from './AuthService.js';
import { OrderService } from './OrderService.js';
import { RecommendationService } from './RecommendationService.js';
import { FilterService } from './FilterService.js';

const apiClient = createApiClient();
const appState = getAppState();

export const productService = new ProductService(apiClient, appState, storageManager);
export const cartService = new CartService(appState, storageManager);
export const wishlistService = new WishlistService(appState, storageManager);
export const authService = new AuthService(appState, storageManager);
export const orderService = new OrderService(appState, storageManager);
export const recommendationService = new RecommendationService(appState, storageManager);
export const filterService = new FilterService(appState);

export { ProductService } from './ProductService.js';
export { CartService } from './CartService.js';
export { WishlistService } from './WishlistService.js';
export { AuthService } from './AuthService.js';
export { OrderService } from './OrderService.js';
export { RecommendationService } from './RecommendationService.js';
export { FilterService } from './FilterService.js';
