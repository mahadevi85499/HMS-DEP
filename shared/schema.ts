// Re-export types from drizzle-schema to maintain compatibility
// This schema file now serves as a compatibility layer

import { z } from "zod";

// Export drizzle schema types for compatibility
export type {
  MenuItem as FullMenuItem,
  InsertMenuItem,
  Order,
  InsertOrder,
  Reservation,
  InsertReservation,
  Table,
  InsertTable,
  ServiceRequest,
  InsertServiceRequest,
  Feedback,
  InsertFeedback,
  LoyaltyPoints,
  InsertLoyaltyPoints
} from './drizzle-schema';

import type {
  MenuItem as FullMenuItemType,
  Order,
  ServiceRequest,
  Reservation,
  Feedback,
  InsertOrder,
  InsertServiceRequest,
  InsertReservation,
  InsertFeedback
} from './drizzle-schema';

// Simple menu item schema for order items (cart items)
export const orderItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  quantity: z.number().min(1),
  pack: z.boolean().default(false),
});

export type OrderItem = z.infer<typeof orderItemSchema>;

// Legacy compatibility types - these map to the new drizzle types
export type MenuItem = OrderItem;
export type OrderEvent = Order;
export type ServiceRequestEvent = ServiceRequest;
export type BillingRequestEvent = ServiceRequest; // Bills are now service requests
export type ReservationEvent = Reservation;
export type FeedbackEvent = Feedback;

// Legacy insert types
export type InsertOrderEvent = InsertOrder;
export type InsertServiceRequestEvent = InsertServiceRequest;
export type InsertBillingRequestEvent = InsertServiceRequest;
export type InsertReservationEvent = InsertReservation;
export type InsertFeedbackEvent = InsertFeedback;

// Empty menu items array (to be populated from database)
export const MENU_ITEMS: FullMenuItemType[] = [];

// Menu categories for the restaurant
export const MENU_CATEGORIES = [
  { id: "starters", name: "Starters" },
  { id: "main-course", name: "Main Course" },
  { id: "desserts", name: "Desserts" },
  { id: "drinks", name: "Drinks" },
  { id: "beverages", name: "Beverages" },
  { id: "snacks", name: "Snacks" },
];
