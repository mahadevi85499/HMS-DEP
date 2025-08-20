// Restaurant Management System Storage Interface
import { DatabaseService } from './database';
import { printerService, type PrintJobData } from './printer';
import type { 
  MenuItem, InsertMenuItem,
  Order, InsertOrder,
  Reservation, InsertReservation,
  Table, InsertTable,
  ServiceRequest, InsertServiceRequest,
  Feedback, InsertFeedback
} from '../shared/drizzle-schema';

export interface IStorage {
  // Menu Management
  getMenuItems(): Promise<MenuItem[]>;
  addMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem>;
  deleteMenuItem(id: string): Promise<boolean>;
  
  // Order Management
  getOrders(): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<Order>): Promise<Order>;
  getOrderById(id: string): Promise<Order | undefined>;
  
  // Kitchen Workflow Methods
  confirmOrderAvailability(id: string, itemsAvailability: Record<string, boolean>): Promise<Order | null>;
  getOrderAvailability(id: string): Promise<any | null>;
  confirmPartialOrder(id: string, replacementItems: {menuItemId: string, quantity: number}[]): Promise<Order | null>;
  cancelOrder(id: string): Promise<Order | null>;
  printOrder(id: string): Promise<Order | null>;
  
  // Reservation Management
  getReservations(): Promise<Reservation[]>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservation(id: string, updates: Partial<Reservation>): Promise<Reservation>;
  
  // Table Management
  getTables(): Promise<Table[]>;
  createTable(table: InsertTable): Promise<Table>;
  updateTable(id: string, updates: Partial<Table>): Promise<Table>;
  
  // Service Request Management
  getServiceRequests(): Promise<ServiceRequest[]>;
  createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest>;
  completeServiceRequest(id: string): Promise<ServiceRequest>;
  
  // Feedback Management
  getFeedback(): Promise<Feedback[]>;
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  
  // Loyalty Points Management
  getLoyaltyPoints(customerId: string): Promise<any>;
  updateLoyaltyPoints(customerId: string, points: number): Promise<any>;
}

// Clean storage implementation ready for Supabase connection
export class MemStorage implements IStorage {
  private menuItems: Map<string, MenuItem> = new Map();
  private orders: Map<string, Order> = new Map();
  private reservations: Map<string, Reservation> = new Map();
  private tables: Map<string, Table> = new Map();
  private serviceRequests: Map<string, ServiceRequest> = new Map();
  private feedback: Map<string, Feedback> = new Map();
  private loyaltyPoints: Map<string, any> = new Map();
  private currentId = 1;

  constructor() {
    // Add some sample data for testing
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample menu items
    const sampleMenuItems = [
      {
        name: "New Test Item",
        description: "A new test menu item",
        price: "12.99",
        category: "starters",
        isVegetarian: true,
        isSpicy: false,
        preparationTime: 10,
        inStock: true,
        inventory: 100,
      },
      {
        name: "Test Preview Item", 
        description: "Testing if preview works",
        price: "5.99",
        category: "starters",
        isVegetarian: false,
        isSpicy: false,
        preparationTime: 15,
        inStock: true,
        inventory: 50,
      }
    ];

    sampleMenuItems.forEach(item => {
      const id = (this.currentId++).toString();
      const menuItem: MenuItem = { 
        ...item, 
        id,
        createdAt: new Date(),
        updatedAt: new Date()
      } as MenuItem;
      this.menuItems.set(id, menuItem);
    });

    // Sample tables
    const sampleTables = [
      { number: 1, seats: 4, status: "available" as const },
      { number: 2, seats: 4, status: "available" as const },
      { number: 3, seats: 2, status: "available" as const },
      { number: 4, seats: 6, status: "available" as const },
      { number: 5, seats: 4, status: "available" as const },
    ];

    sampleTables.forEach(table => {
      const id = (this.currentId++).toString();
      const newTable: Table = { 
        ...table, 
        id, 
        createdAt: new Date() 
      } as Table;
      this.tables.set(id, newTable);
    });

    // Sample orders
    const sampleOrders = [
      {
        tableNumber: "1",
        customerName: "Test Customer",
        items: [
          { menuItemId: "1", name: "New Test Item", quantity: 1, price: 12.99 },
          { menuItemId: "2", name: "Test Preview Item", quantity: 1, price: 5.99 }
        ],
        status: "pending" as const,
        totalAmount: "18.98",
        orderType: "dine-in" as const,
        paymentMode: "CASH",
        loyaltyPointsEarned: 18,
      },
      {
        tableNumber: "2",
        customerName: "Kitchen Test Customer",
        items: [
          { menuItemId: "1", name: "New Test Item", quantity: 2, price: 12.99 },
          { menuItemId: "2", name: "Test Preview Item", quantity: 1, price: 5.99 }
        ],
        status: "kitchen-review" as const,
        totalAmount: "31.97",
        orderType: "dine-in" as const,
        paymentMode: "UPI",
        loyaltyPointsEarned: 32,
      }
    ];

    sampleOrders.forEach(orderData => {
      const orderId = (this.currentId++).toString();
      const order: Order = { 
        ...orderData, 
        id: orderId, 
        createdAt: new Date(), 
        updatedAt: new Date() 
      } as Order;
      this.orders.set(orderId, order);
    });

    // Sample service request
    const sampleServiceRequest = {
      tableNumber: 1,
      requestType: "water" as const,
      status: "pending" as const,
    };

    const serviceId = (this.currentId++).toString();
    const serviceRequest: ServiceRequest = { 
      ...sampleServiceRequest, 
      id: serviceId, 
      createdAt: new Date() 
    } as ServiceRequest;
    this.serviceRequests.set(serviceId, serviceRequest);
  }

  // Menu Management
  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values());
  }

  async addMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const id = (this.currentId++).toString();
    const menuItem: MenuItem = { 
      ...item, 
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    } as MenuItem;
    this.menuItems.set(id, menuItem);
    return menuItem;
  }

  async updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem> {
    const existing = this.menuItems.get(id);
    if (!existing) throw new Error('Menu item not found');
    
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.menuItems.set(id, updated);
    return updated;
  }

  async deleteMenuItem(id: string): Promise<boolean> {
    return this.menuItems.delete(id);
  }

  // Order Management
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = (this.currentId++).toString();
    const now = new Date();
    const newOrder: Order = { 
      ...order, 
      id, 
      createdAt: now, 
      updatedAt: now 
    } as Order;
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order> {
    const existing = this.orders.get(id);
    if (!existing) throw new Error('Order not found');
    
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.orders.set(id, updated);
    return updated;
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  // Reservation Management
  async getReservations(): Promise<Reservation[]> {
    return Array.from(this.reservations.values());
  }

  async createReservation(reservation: InsertReservation): Promise<Reservation> {
    const id = (this.currentId++).toString();
    const newReservation: Reservation = { 
      ...reservation, 
      id, 
      createdAt: new Date() 
    } as Reservation;
    this.reservations.set(id, newReservation);
    return newReservation;
  }

  async updateReservation(id: string, updates: Partial<Reservation>): Promise<Reservation> {
    const existing = this.reservations.get(id);
    if (!existing) throw new Error('Reservation not found');
    
    const updated = { ...existing, ...updates };
    this.reservations.set(id, updated);
    return updated;
  }

  // Table Management
  async getTables(): Promise<Table[]> {
    return Array.from(this.tables.values()).sort((a, b) => a.number - b.number);
  }

  async createTable(table: InsertTable): Promise<Table> {
    // Check for duplicate table numbers
    const existingTables = Array.from(this.tables.values());
    const duplicateTable = existingTables.find(t => t.number === table.number);
    
    if (duplicateTable) {
      throw new Error(`Table number ${table.number} already exists. Please choose a different number.`);
    }
    
    const id = (this.currentId++).toString();
    const newTable: Table = { 
      ...table, 
      id, 
      createdAt: new Date() 
    } as Table;
    this.tables.set(id, newTable);
    return newTable;
  }

  async updateTable(id: string, updates: Partial<Table>): Promise<Table> {
    const existing = this.tables.get(id);
    if (!existing) throw new Error('Table not found');
    
    const updated = { ...existing, ...updates };
    this.tables.set(id, updated);
    return updated;
  }

  // Service Request Management
  async getServiceRequests(): Promise<ServiceRequest[]> {
    return Array.from(this.serviceRequests.values());
  }

  async createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest> {
    const id = (this.currentId++).toString();
    const newRequest: ServiceRequest = { 
      ...request, 
      id, 
      createdAt: new Date() 
    } as ServiceRequest;
    this.serviceRequests.set(id, newRequest);
    return newRequest;
  }

  async completeServiceRequest(id: string): Promise<ServiceRequest> {
    const existing = this.serviceRequests.get(id);
    if (!existing) throw new Error('Service request not found');
    
    const updated = { ...existing, status: 'completed', completedAt: new Date() };
    this.serviceRequests.set(id, updated);
    return updated;
  }

  // Feedback Management
  async getFeedback(): Promise<Feedback[]> {
    return Array.from(this.feedback.values());
  }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const id = (this.currentId++).toString();
    const newFeedback: Feedback = { 
      ...feedbackData, 
      id, 
      createdAt: new Date() 
    } as Feedback;
    this.feedback.set(id, newFeedback);
    return newFeedback;
  }

  // Loyalty Points Management
  async getLoyaltyPoints(customerId: string): Promise<any> {
    return this.loyaltyPoints.get(customerId) || { customerId, points: 0 };
  }

  async updateLoyaltyPoints(customerId: string, points: number): Promise<any> {
    const loyaltyData = { customerId, points, lastUpdated: new Date() };
    this.loyaltyPoints.set(customerId, loyaltyData);
    return loyaltyData;
  }

  // Kitchen Workflow Methods
  async confirmOrderAvailability(id: string, itemsAvailability: Record<string, boolean>): Promise<Order | null> {
    const order = this.orders.get(id);
    if (!order) return null;

    // Process items availability
    const items = order.items as any[];
    const availableItems: any[] = [];
    const unavailableItems: any[] = [];
    let availableAmount = 0;

    items.forEach(item => {
      const isAvailable = itemsAvailability[item.menuItemId || item.id];
      const processedItem = { ...item, isAvailable };
      
      if (isAvailable) {
        availableItems.push(processedItem);
        availableAmount += (item.price * item.quantity);
      } else {
        unavailableItems.push(processedItem);
      }
    });

    // Update order with availability data
    const updatedOrder = {
      ...order,
      status: 'availability-check',
      items: [...availableItems, ...unavailableItems],
      availableAmount: availableAmount.toString(),
      unavailableItems: unavailableItems,
      kitchenConfirmedAt: new Date(),
      updatedAt: new Date()
    };

    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async getOrderAvailability(id: string): Promise<any | null> {
    const order = this.orders.get(id);
    if (!order || order.status !== 'availability-check') return null;

    const items = order.items as any[];
    const availableItems = items.filter(item => item.isAvailable !== false);
    const unavailableItems = items.filter(item => item.isAvailable === false);

    return {
      orderId: order.id,
      tableNumber: order.tableNumber,
      customerName: order.customerName,
      availableItems,
      unavailableItems,
      originalAmount: parseFloat(order.totalAmount),
      availableAmount: parseFloat(order.availableAmount || order.totalAmount),
      createdAt: order.createdAt
    };
  }

  async confirmPartialOrder(id: string, replacementItems: {menuItemId: string, quantity: number}[]): Promise<Order | null> {
    const order = this.orders.get(id);
    if (!order) return null;

    // Add replacement items to the order
    const existingItems = order.items as any[];
    const availableExistingItems = existingItems.filter(item => item.isAvailable !== false);
    
    // Get menu items for replacement calculations
    const menuItems = Array.from(this.menuItems.values());
    const replacements = replacementItems.map(replacement => {
      const menuItem = menuItems.find(item => item.id === replacement.menuItemId);
      if (!menuItem) throw new Error(`Menu item ${replacement.menuItemId} not found`);
      
      return {
        menuItemId: menuItem.id,
        name: menuItem.name,
        quantity: replacement.quantity,
        price: parseFloat(menuItem.price),
        isReplacement: true
      };
    });

    const allItems = [...availableExistingItems, ...replacements];
    const totalAmount = allItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const updatedOrder = {
      ...order,
      status: 'preparing',
      items: allItems,
      totalAmount: totalAmount.toString(),
      customerConfirmedAt: new Date(),
      needsPrinting: true,
      updatedAt: new Date()
    };

    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async cancelOrder(id: string): Promise<Order | null> {
    const order = this.orders.get(id);
    if (!order) return null;

    const cancelledOrder = {
      ...order,
      status: 'cancelled',
      updatedAt: new Date()
    };

    this.orders.set(id, cancelledOrder);
    return cancelledOrder;
  }

  async printOrder(id: string): Promise<Order | null> {
    const order = this.orders.get(id);
    if (!order) return null;

    // Prepare print job data
    const printJobData: PrintJobData = {
      orderId: order.id,
      tableNumber: order.tableNumber || 'N/A',
      customerName: order.customerName,
      items: (order.items as any[]).map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        isReplacement: item.isReplacement || false
      })),
      totalAmount: order.totalAmount,
      orderType: order.orderType || 'dine-in',
      timestamp: order.createdAt?.toISOString() || new Date().toISOString()
    };

    // Send to printer service
    const printSuccess = await printerService.printOrder(printJobData);

    const printedOrder = {
      ...order,
      printedAt: new Date(),
      needsPrinting: !printSuccess, // Keep flag if printing failed
      updatedAt: new Date()
    };

    this.orders.set(id, printedOrder);
    return printedOrder;
  }
}

// Initialize storage based on DATABASE_URL
function initializeStorage(): IStorage {
  // Log all environment variables for debugging
  console.log('Environment variables:', {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL_EXISTS: !!process.env.DATABASE_URL,
    SUPABASE_DB_PASSWORD_EXISTS: !!process.env.SUPABASE_DB_PASSWORD
  });
  
  // Try to use database first, fallback to memory if database is not available
  if (process.env.DATABASE_URL) {
    try {
      console.log('📦 Storage initialized: PostgreSQL Database');
      return new DatabaseService();
    } catch (error) {
      console.warn('⚠️ Failed to initialize database connection:', error);
      console.log('📦 Falling back to In-Memory Storage');
      return new MemStorage();
    }
  } else {
    console.log('📦 Storage initialized: In-Memory Storage (no DATABASE_URL provided)');
    return new MemStorage();
  }
}

export const storage = initializeStorage();
