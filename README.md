# 🏨 HMS - Hotel Management System

> **Complete Hotel Management System with One-Click Deployment**  
> Created by: **Claude Assistant**  
> Project: **HMS Deployment Ready**

![Hotel Management System](https://img.shields.io/badge/Hotel-Management-blue)
![React](https://img.shields.io/badge/React-18.3.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue)
![Express](https://img.shields.io/badge/Express-4.21.2-green)
![Supabase](https://img.shields.io/badge/Database-Supabase-green)

## ✨ Features

### 🏨 **Core Hotel Management**
- **Multi-Portal System**: Admin, Staff, Customer, and Kitchen interfaces
- **Real-time Order Management**: Live order tracking and status updates
- **Table Management**: Dynamic table assignment and status monitoring
- **Service Request System**: Customer service requests with real-time alerts
- **Integrated Billing**: Complete billing and payment processing

### 🖨️ **Hardware Integration**
- **Thermal Printer Support**: Auto-receipt printing for orders
- **Real-time Notifications**: Instant alerts for staff and kitchen
- **Mobile Responsive**: Works on all devices and screen sizes

### 🔧 **Technical Features**
- **Fullstack TypeScript**: End-to-end type safety
- **Modern React**: Latest React 18 with hooks and context
- **Express.js Backend**: Robust API with middleware support
- **Supabase Database**: PostgreSQL with real-time subscriptions
- **Vite Development**: Fast development with HMR

## 🚀 Quick Start

### **One-Click Deployment**
Simply double-click the deployment file:
```
HM-Final.bat
```

### **Manual Setup**
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

## 🌐 **Application URLs**

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`
- **Integrated Server**: `http://localhost:5000` (serves both)

## 📁 **Project Structure**

```
HMS/
├── client/               # React Frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Application pages
│   │   ├── hooks/        # Custom React hooks
│   │   └── lib/          # Utilities and helpers
├── server/               # Express Backend
│   ├── index.ts          # Main server entry
│   ├── routes.ts         # API routes
│   ├── database.ts       # Database configuration
│   └── printer.ts        # Thermal printer integration
├── shared/               # Shared types and schemas
└── schema/               # Database schemas
```

## 🔧 **Available Scripts**

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run check` | Type checking |
| `npm run db:push` | Push database schema |

## 🗄️ **Database Configuration**

### **Supabase Setup**
1. Create a Supabase project
2. Run the schema file: `schema/supabase-schema.sql`
3. Configure environment variables in `server/.env`

### **Environment Variables**
```env
DATABASE_URL=your_supabase_connection_string
SUPABASE_DB_PASSWORD=your_password
NODE_ENV=development
PORT=5000
```

## 🏗️ **System Architecture**

```
┌─────────────────────────────────────────────────────┐
│                HMS Architecture                     │
│  ┌─────────────────┐    ┌─────────────────────────┐  │
│  │   Express API   │◄──►│    React Frontend       │  │
│  │   (Port 5000)   │    │    (Vite Dev Server)    │  │
│  │                 │    │                         │  │
│  │  • Order API    │    │  • Admin Dashboard      │  │
│  │  • Menu API     │    │  • Staff Interface      │  │
│  │  • Billing API  │    │  • Customer Portal      │  │
│  │  • Reports API  │    │  • Kitchen Display      │  │
│  └─────────────────┘    └─────────────────────────┘  │
│           │                                          │
│  ┌─────────────────┐    ┌─────────────────────────┐  │
│  │ Supabase        │    │  Thermal Printer        │  │
│  │ PostgreSQL      │    │  Receipt System         │  │
│  └─────────────────┘    └─────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

## 🎯 **User Portals**

### **👑 Admin Portal**
- Dashboard with analytics
- Menu management
- Staff management
- Financial reports
- System settings

### **👨‍💼 Staff Portal**
- Order management
- Table status
- Service requests
- Kitchen coordination

### **👤 Customer Portal**
- Browse menu
- Place orders
- Request services
- View order status

### **👨‍🍳 Kitchen Portal**
- Incoming orders
- Order prioritization
- Status updates
- Print receipts

## 🔐 **Security Features**

- Input validation with Zod schemas
- SQL injection prevention
- Session management
- Environment variable protection
- Type-safe API endpoints

## 📱 **Mobile Support**

- Responsive design for all screen sizes
- Touch-friendly interfaces
- Mobile-optimized navigation
- PWA capabilities

## 🛠️ **Deployment Options**

### **Local Development**
```bash
# Quick start
./HM-Final.bat

# or manually
npm run dev
```

### **Production Deployment**
```bash
npm run build
npm run start
```

### **Docker Deployment** (Optional)
```dockerfile
# Dockerfile included for containerization
docker build -t hms .
docker run -p 5000:5000 hms
```

## 📊 **Performance Features**

- **Fast Development**: Vite with HMR
- **Optimized Build**: Production-ready bundles
- **Database Optimization**: Indexed queries
- **Caching**: Strategic caching layers
- **Real-time Updates**: WebSocket connections

## 🐛 **Troubleshooting**

### **Common Issues**

1. **Port 5000 in use**
   ```bash
   # Kill process on port 5000
   npx kill-port 5000
   ```

2. **Dependencies issues**
   ```bash
   # Clean install
   rm -rf node_modules
   npm install
   ```

3. **Database connection**
   - Check `.env` file configuration
   - Verify Supabase credentials
   - Test database connectivity

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 **License**

MIT License - see LICENSE file for details

## 🎯 **Created By**

**Claude Assistant** - AI Assistant specialized in full-stack development

---

## 🚀 **Get Started Now!**

```bash
# Clone the repository
git clone https://github.com/mahadevi85499/HMS-DEP.git

# Navigate to project
cd HMS-DEP

# One-click deployment
./HM-Final.bat
```

**Your Hotel Management System will be running at `http://localhost:5173`** 🏨✨

---

*For support or questions, please open an issue in this repository.*
