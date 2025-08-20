// Printer Service for Restaurant Orders
// This can be extended to integrate with actual receipt printers

export interface PrintJobData {
  orderId: string;
  tableNumber: string;
  customerName?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    isReplacement?: boolean;
  }>;
  totalAmount: string;
  orderType: string;
  timestamp: string;
  specialInstructions?: string;
}

export class PrinterService {
  private static instance: PrinterService;
  private isConnected: boolean = false;
  private printerQueue: PrintJobData[] = [];

  constructor() {
    this.initializePrinter();
  }

  public static getInstance(): PrinterService {
    if (!PrinterService.instance) {
      PrinterService.instance = new PrinterService();
    }
    return PrinterService.instance;
  }

  private async initializePrinter() {
    try {
      // Simulate printer initialization
      console.log('🖨️ Initializing thermal printer...');
      
      // In a real implementation, this would connect to actual printer hardware
      // Example integrations:
      // - ESC/POS printers via USB/Serial
      // - Network thermal printers
      // - Star TSP printers
      // - Epson TM series printers
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      this.isConnected = true;
      console.log('✅ Printer connected and ready');
    } catch (error) {
      console.error('❌ Failed to initialize printer:', error);
      this.isConnected = false;
    }
  }

  public async printOrder(orderData: PrintJobData): Promise<boolean> {
    try {
      if (!this.isConnected) {
        console.warn('⚠️ Printer not connected, adding to queue...');
        this.printerQueue.push(orderData);
        return false;
      }

      console.log('🖨️ Printing order:', orderData.orderId);
      
      // Generate receipt content
      const receipt = this.generateReceipt(orderData);
      
      // In a real implementation, this would send to actual printer
      await this.sendToPrinter(receipt);
      
      console.log('✅ Order printed successfully');
      return true;
      
    } catch (error) {
      console.error('❌ Failed to print order:', error);
      return false;
    }
  }

  private generateReceipt(orderData: PrintJobData): string {
    const { orderId, tableNumber, customerName, items, totalAmount, orderType, timestamp } = orderData;
    
    let receipt = '';
    receipt += '================================\n';
    receipt += '        KITCHEN ORDER\n';
    receipt += '================================\n';
    receipt += `Order ID: ${orderId}\n`;
    receipt += `Table: ${tableNumber}\n`;
    if (customerName) {
      receipt += `Customer: ${customerName}\n`;
    }
    receipt += `Type: ${orderType.toUpperCase()}\n`;
    receipt += `Time: ${new Date(timestamp).toLocaleString()}\n`;
    receipt += '--------------------------------\n';
    receipt += 'ITEMS:\n';
    receipt += '--------------------------------\n';
    
    items.forEach((item, index) => {
      const itemTotal = (item.price * item.quantity).toFixed(2);
      receipt += `${index + 1}. ${item.name}\n`;
      receipt += `   Qty: ${item.quantity} × ₹${item.price} = ₹${itemTotal}\n`;
      if (item.isReplacement) {
        receipt += '   *** REPLACEMENT ITEM ***\n';
      }
      receipt += '\n';
    });
    
    receipt += '--------------------------------\n';
    receipt += `TOTAL: ₹${totalAmount}\n`;
    receipt += '================================\n';
    receipt += 'PREPARATION INSTRUCTIONS:\n';
    receipt += '- Check all items carefully\n';
    receipt += '- Mark as complete when ready\n';
    receipt += '- Notify service staff\n';
    receipt += '================================\n';
    receipt += `Printed: ${new Date().toLocaleString()}\n`;
    
    return receipt;
  }

  private async sendToPrinter(content: string): Promise<void> {
    // Simulate printing delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Log the receipt content (in real implementation, this would go to printer)
    console.log('\n📄 KITCHEN RECEIPT:\n' + content);
    
    // In a real implementation, this would use printer drivers like:
    /*
    import * as escpos from 'escpos';
    import * as SerialPort from 'serialport';
    
    const device = new escpos.Serial('/dev/ttyUSB0');
    const printer = new escpos.Printer(device);
    
    device.open(() => {
      printer
        .text(content)
        .cut()
        .close();
    });
    */
  }

  public async processQueue(): Promise<void> {
    if (!this.isConnected || this.printerQueue.length === 0) {
      return;
    }

    const job = this.printerQueue.shift();
    if (job) {
      await this.printOrder(job);
    }
  }

  public getStatus(): { connected: boolean; queueSize: number } {
    return {
      connected: this.isConnected,
      queueSize: this.printerQueue.length
    };
  }

  public async testPrint(): Promise<boolean> {
    const testOrder: PrintJobData = {
      orderId: 'TEST-001',
      tableNumber: '99',
      customerName: 'Test Customer',
      items: [
        { name: 'Test Item', quantity: 1, price: 10.00 }
      ],
      totalAmount: '10.00',
      orderType: 'test',
      timestamp: new Date().toISOString()
    };

    return await this.printOrder(testOrder);
  }
}

// Singleton instance
export const printerService = PrinterService.getInstance();

// Start queue processing (runs every 5 seconds)
setInterval(() => {
  printerService.processQueue();
}, 5000);
