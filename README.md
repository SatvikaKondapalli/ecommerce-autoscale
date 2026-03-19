# 🛒 Auto-Scaling E-Commerce Application with Load Testing

A production-grade, cloud-native e-commerce backend built with Node.js and deployed on AWS with automatic scaling capabilities. The application demonstrates horizontal auto-scaling using AWS EC2 Auto Scaling Groups, Application Load Balancer, and RDS MySQL — tested under heavy load using Apache JMeter.

---

## 📌 Project Overview

| Item | Details |
|------|---------|
| **Course** | Cloud Computing and Virtualization Laboratory |
| **Topic** | Auto-Scaling E-Commerce Application with Load Testing |
| **Cloud Platform** | AWS (Asia Pacific - Mumbai `ap-south-1`) |
| **Backend** | Node.js + Express |
| **Database** | AWS RDS MySQL 8.x |
| **Load Testing** | Apache JMeter 5.6.3 |
| **Containerization** | Docker + Docker Compose |

---

## 🏗️ Architecture

```
Internet (Users / JMeter Load Test)
              ↓
   Application Load Balancer (ALB)
   ecommerce-alb (Internet-facing)
              ↓
   Auto Scaling Group (ecommerce-asg)
   ┌─────────────────────────────┐
   │  EC2 Instance 1 (ap-south-1a) │
   │  EC2 Instance 2 (ap-south-1b) │  ← scales 1 to 6
   │  EC2 Instance N ...           │
   └─────────────────────────────┘
              ↓
     AWS RDS MySQL (Private Subnet)
              ↑
     CloudWatch Monitoring & Alarms
     (triggers scaling at 20% CPU)
```

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js 18, Express.js |
| Database | MySQL 8 (AWS RDS) |
| Process Manager | PM2 |
| Containerization | Docker, Docker Compose |
| Cloud | AWS EC2, RDS, ALB, ASG, VPC, CloudWatch |
| Load Testing | Apache JMeter 5.6.3 |
| Version Control | Git + GitHub |

---

## 📁 Project Structure

```
ecommerce-autoscale/
├── src/
│   ├── app.js                  # Main Express application
│   ├── controllers/
│   │   ├── orderController.js  # Order business logic
│   │   └── productController.js # Product business logic
│   ├── middleware/
│   │   └── errorHandler.js     # Global error handling
│   ├── models/
│   │   └── db.js               # MySQL connection pool + DB init
│   └── routes/
│       ├── cart.js             # Cart API routes
│       ├── orders.js           # Orders API routes
│       └── products.js         # Products API routes
├── Dockerfile                  # Docker image definition
├── docker-compose.yml          # Local development setup
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### Health Check
```
GET /health
Response: { "status": "healthy", "timestamp": "...", "instance": "i-xxx" }
```

### Products
```
GET  /api/products          → Get all products
GET  /api/products/:id      → Get single product
GET  /api/products/search/:query → Search products
```

### Cart
```
POST   /api/cart/add        → Add item to cart
GET    /api/cart/:session_id → View cart
DELETE /api/cart/:session_id → Clear cart
```

### Orders
```
POST /api/orders            → Place an order
GET  /api/orders            → Get all orders
```

---

## ⚙️ AWS Infrastructure Setup

### 1. VPC Configuration
```
CIDR: 10.0.0.0/16
Public Subnets:  10.0.0.0/20  (ap-south-1a)
                 10.0.16.0/20 (ap-south-1b)
Private Subnets: 10.0.128.0/20 (ap-south-1a)
                 10.0.144.0/20 (ap-south-1b)
Internet Gateway: attached
```

### 2. Security Groups
```
ecommerce-alb-sg  → HTTP(80), HTTPS(443) from 0.0.0.0/0
ecommerce-app-sg  → Port 3000 from ALB-sg, SSH(22)
ecommerce-rds-sg  → MySQL(3306) from app-sg only
```

### 3. RDS MySQL
```
Instance: db.t3.micro
Engine:   MySQL 8.x
Subnet:   Private subnets
Access:   No public access
Database: ecommerce_db
```

### 4. EC2 + AMI
```
Base AMI:      Amazon Linux 2023
Instance type: t2.micro
AMI created:   ecommerce-app-ami-v1
               (Node.js 18, PM2, app pre-installed)
```

### 5. Application Load Balancer
```
Name:    ecommerce-alb
Scheme:  Internet-facing
Subnets: Both public subnets (2 AZs)
Target:  ecommerce-tg (port 3000, /health check)
```

### 6. Auto Scaling Group
```
Name:     ecommerce-asg
Min:      1 instance
Max:      6 instances
Desired:  2 instances
Policy:   Target tracking - CPU utilization at 20%
Cooldown: 60 seconds
```

---

## 🐳 Local Development

### Prerequisites
- Docker Desktop
- Node.js 18+
- Git

### Run Locally
```bash
# Clone the repository
git clone https://github.com/SatvikaKondapalli/ecommerce-autoscale.git
cd ecommerce-autoscale

# Start with Docker Compose
docker-compose up --build

# Test endpoints
curl http://localhost:3000/health
curl http://localhost:3000/api/products
```

### Environment Variables (.env)
```env
PORT=3000
DB_HOST=your-rds-endpoint.ap-south-1.rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=yourpassword
DB_NAME=ecommerce_db
NODE_ENV=production
```

---

## 🧪 Load Testing with Apache JMeter

### Test Scenarios

| Scenario | Users | Ramp-up | Loop | Result |
|----------|-------|---------|------|--------|
| Normal Load | 50 | 30s | 100 | Baseline |
| Spike Load | 300 | 10s | 200 | Triggers scaling |
| Stress Load | 1000 | 5s | 200 | Max throughput |

### Results (Spike Test - 300 Users)

| Metric | Value |
|--------|-------|
| Total Requests | 109,717 |
| Average Response Time | 130ms |
| Min Response Time | 19ms |
| Max Response Time | 2330ms |
| Error Rate | **0.00%** |
| Throughput | ~2,000 req/sec |

### Running JMeter Tests
```bash
# GUI Mode
cd apache-jmeter-5.6.3/bin
./jmeter

# Load the test plan
# File → Open → ecommerce-load-test.jmx
# Press Play ▶️
```

---

## 📈 Auto Scaling Behavior

### Scale Out (Add Instances)
```
JMeter sends 1000+ concurrent users
    ↓
CPU utilization rises above 20%
    ↓
CloudWatch AlarmHigh triggers
    ↓
ASG launches new EC2 instances from AMI
    ↓
New instances pass health checks
    ↓
ALB starts routing traffic to new instances
    ↓
CPU drops back to normal
```

### Scale In (Remove Instances)
```
Load test stopped
    ↓
CPU drops below 20%
    ↓
CloudWatch AlarmLow triggers
    ↓
ASG terminates extra instances (after cooldown)
    ↓
Returns to minimum desired capacity
```

---

## 📊 CloudWatch Monitoring

Dashboard: **ecommerce-dashboard**

| Widget | Metric |
|--------|--------|
| CPU Utilization | Average across all ASG instances |
| Request Count | ALB total requests per minute |

Alarms auto-created by target tracking policy:
- `TargetTracking-ecommerce-asg-AlarmHigh` → triggers scale out
- `TargetTracking-ecommerce-asg-AlarmLow` → triggers scale in

---

## 🗄️ Database Schema

```sql
-- Products table
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT DEFAULT 100,
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_email VARCHAR(255) NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Sample Products (Auto-seeded)
```
Laptop Pro 15      - $999.99  - Electronics
Wireless Headphones - $149.99 - Electronics
Running Shoes       - $89.99  - Sports
Coffee Maker        - $59.99  - Kitchen
Yoga Mat            - $29.99  - Sports
```

---

## 💰 AWS Cost Estimate (Lab Project)

| Resource | Type | Cost/hr |
|----------|------|---------|
| EC2 (per instance) | t2.micro | $0.0116 |
| RDS | db.t3.micro | $0.017 |
| ALB | - | $0.008 |
| **Total (2 instances)** | | **~$0.05/hr** |

> ⚠️ Remember to delete all resources after submission to avoid charges!

---

## 🧹 Cleanup (After Submission)

```
1. Delete Auto Scaling Group (ecommerce-asg)
2. Delete Load Balancer (ecommerce-alb)
3. Delete Target Group (ecommerce-tg)
4. Terminate EC2 instances
5. Delete RDS instance (ecommerce-db)
6. Deregister AMI (ecommerce-app-ami-v1)
7. Delete Snapshots
8. Delete VPC (ecommerce-vpc)
```

---

## 👩‍💻 Author

**Satvika Kondapalli**  
Cloud Computing and Virtualization Laboratory  
B.Tech CSE — 3rd Year

---

## 📄 License

This project is for educational purposes as part of a laboratory course.
