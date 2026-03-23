# GymPro Management System

Full-stack Gym Management System built with Spring Boot 3.2 + React 18 + MySQL 8.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.0+ |

---

## Quick Start

### 1. MySQL Setup

```sql
-- MySQL will auto-create the database via createDatabaseIfNotExist=true
-- Just make sure MySQL is running on port 3306
-- Default credentials: root / root  (change in application.properties if different)
```

### 2. Backend Setup

```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run
```

Backend starts on **http://localhost:8080**

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend starts on **http://localhost:3000**

---

## Default Login

| Field    | Value     |
|----------|-----------|
| Username | `admin`   |
| Password | `admin123`|

---

## Project Structure

```
gym-management/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/gym/
│       │   ├── GymManagementApplication.java
│       │   ├── config/SecurityConfig.java
│       │   ├── controller/
│       │   │   ├── AuthController.java
│       │   │   ├── DashboardController.java
│       │   │   ├── MemberController.java
│       │   │   ├── TrainerController.java
│       │   │   ├── SubscriptionPlanController.java
│       │   │   ├── SubscriptionController.java
│       │   │   ├── PaymentController.java
│       │   │   ├── WorkoutController.java
│       │   │   ├── DietPlanController.java
│       │   │   ├── TrainerPlanController.java
│       │   │   ├── AttendanceController.java
│       │   │   └── ProgressController.java
│       │   ├── entity/
│       │   │   ├── Trainer.java
│       │   │   ├── Member.java
│       │   │   ├── SubscriptionPlan.java
│       │   │   ├── MemberSubscription.java
│       │   │   ├── Payment.java
│       │   │   ├── Workout.java
│       │   │   ├── DietPlan.java
│       │   │   ├── Meal.java
│       │   │   ├── TrainerPlan.java
│       │   │   ├── PlanWorkoutSchedule.java
│       │   │   ├── Attendance.java
│       │   │   └── MemberProgress.java
│       │   ├── repository/         (Spring Data JPA repos)
│       │   └── security/
│       │       ├── JwtUtil.java
│       │       └── JwtAuthFilter.java
│       └── resources/application.properties
│
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.js
        ├── index.js
        ├── context/AuthContext.js
        ├── hooks/useApi.js
        ├── services/api.js
        ├── components/
        │   ├── layout/ (Sidebar, Navbar, Layout)
        │   └── common/ (Modal, Table, StatCard, Badge, Button, Input, Select)
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Members.js
            ├── Trainers.js
            ├── Subscriptions.js
            ├── Payments.js
            ├── Workouts.js
            ├── DietPlans.js
            ├── TrainerPlans.js
            ├── Attendance.js
            └── Progress.js
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login (returns JWT) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Summary stats |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members` | List all (supports ?search=, ?status=) |
| POST | `/api/members` | Create member |
| PUT | `/api/members/{id}` | Update member |
| DELETE | `/api/members/{id}` | Delete member |
| POST | `/api/members/{id}/checkin` | Check in |
| POST | `/api/members/{id}/checkout` | Check out |

### Trainers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trainers` | List all |
| POST | `/api/trainers` | Create |
| PUT | `/api/trainers/{id}` | Update |
| DELETE | `/api/trainers/{id}` | Delete |

### Subscription Plans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subscription-plans` | List plans |
| POST | `/api/subscription-plans` | Create plan |
| PUT | `/api/subscription-plans/{id}` | Update |
| DELETE | `/api/subscription-plans/{id}` | Delete |

### Subscriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subscriptions` | List (supports ?memberId=) |
| POST | `/api/subscriptions` | Enroll member |
| GET | `/api/subscriptions/expiring-soon` | Expiring in 7 days |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payments` | List all |
| POST | `/api/payments` | Record payment |
| GET | `/api/payments/revenue-summary` | Revenue stats + recent payments |

### Workouts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workouts` | List (supports ?category=) |
| POST | `/api/workouts` | Create |
| PUT | `/api/workouts/{id}` | Update |
| DELETE | `/api/workouts/{id}` | Delete |

### Diet Plans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/diet-plans` | List all |
| POST | `/api/diet-plans` | Create (with meals) |
| PUT | `/api/diet-plans/{id}` | Update |
| DELETE | `/api/diet-plans/{id}` | Delete |

### Trainer Plans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trainer-plans` | List (supports ?trainerId=, ?memberId=) |
| POST | `/api/trainer-plans` | Create (with schedule) |
| PUT | `/api/trainer-plans/{id}` | Update |
| DELETE | `/api/trainer-plans/{id}` | Delete |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance` | All records |
| GET | `/api/attendance/today` | Today's attendance |

### Progress
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/progress/{memberId}` | Member's progress history |
| POST | `/api/progress/{memberId}` | Add progress record |

---

## Configuration

Edit `backend/src/main/resources/application.properties` to change:
- Database URL / credentials
- JWT secret key
- Server port

---

## Features

- ✅ JWT authentication with protected routes
- ✅ Member management with trainer assignment
- ✅ Attendance tracking (check-in / check-out)
- ✅ Subscription plans + member enrollment
- ✅ Payment recording + revenue dashboard
- ✅ Workout library by category
- ✅ Diet plans with meal breakdown + macros
- ✅ Trainer plans with weekly workout schedule grid
- ✅ Progress tracking with BMI auto-calc + Recharts trend charts
- ✅ Dark mode UI throughout
- ✅ Responsive layout with collapsible sidebar
