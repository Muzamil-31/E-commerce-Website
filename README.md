# ShopNest – E-Commerce Application

ShopNest is a modern, responsive e-commerce application built using React, Tailwind CSS, Redux Toolkit and Firebase. It provides a complete shopping experience with product browsing, cart management, wishlist, authentication, checkout, order tracking and an admin dashboard.

## Features

### Customer Features

- Responsive and modern user interface
- Animated hero banner and brand logo carousel
- Product listing and product details
- Product search, filtering, sorting and pagination
- Shopping cart and wishlist management
- Stock availability validation
- Email/password and Google authentication
- Password reset
- Customer profile management
- Checkout with shipping address validation
- Demo payment methods
- Order history and order tracking
- Product ratings and reviews
- Toast notifications
- Skeleton loading and error handling

### Admin Features

- Role-based admin authentication
- Admin dashboard with statistics
- Product management (CRUD)
- Category management
- Inventory and stock management
- Customer management
- Order management
- Order status updates
- Manual demo payment confirmation

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development and build tool |
| Tailwind CSS | Styling and responsiveness |
| JavaScript (ES6+) | Application logic |
| Redux Toolkit | Global state management |
| Context API | Authentication state management |
| TanStack Query | Data fetching and caching |
| Axios | Product data migration |
| React Router | Client-side routing |
| Firebase Authentication | User authentication |
| Cloud Firestore | Database |
| Formik | Form management |
| Yup | Form validation |
| React Icons | Icons and brand logos |
| React Hot Toast | Notifications |
| Motion | UI animations |
| LocalStorage | Cart and wishlist persistence |

## Project Architecture

The application follows a modular, feature-based architecture with reusable components, custom hooks, centralized state management and separation of concerns.

```text
ShopNest/
├── public/
│   ├── images/
│   └── robots.txt
├── src/
│   ├── admin/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   └── pages/
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── home/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── wishlist/
│   │   ├── checkout/
│   │   └── orders/
│   ├── config/
│   ├── contexts/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── redux/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validation/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js compatible with the installed Vite version
- npm
- Firebase account
- Git

### Installation

1. Clone the repository.

```bash
git clone <repository-url>
```

2. Navigate to the project directory.

```bash
cd ShopNest
```

3. Install dependencies.

```bash
npm install
```

4. Create a `.env` file in the root directory.

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

5. Configure Firebase Authentication and Cloud Firestore.

6. Start the development server.

```bash
npm run dev
```

## Firebase Configuration

- Create a Firebase project.
- Register a web application.
- Enable Email/Password and Google authentication.
- Create a Cloud Firestore database.
- Configure Firestore security rules.
- Import or create product and category data.
- Assign the admin role through the Firebase Console to an authorized user.

## Application Routes

### Customer Routes

| Route | Page |
|---|---|
| `/` | Home |
| `/products` | Products |
| `/products/:id` | Product Details |
| `/cart` | Shopping Cart |
| `/wishlist` | Wishlist |
| `/checkout` | Checkout |
| `/login` | Login |
| `/register` | Register |
| `/forgot-password` | Forgot Password |
| `/profile` | User Profile |
| `/orders` | My Orders |
| `/orders/:id` | Order Details |

### Admin Routes

| Route | Page |
|---|---|
| `/admin` | Dashboard |
| `/admin/products` | Product Management |
| `/admin/products/add` | Add Product |
| `/admin/products/edit/:id` | Edit Product |
| `/admin/categories` | Category Management |
| `/admin/orders` | Order Management |
| `/admin/customers` | Customer Management |
| `/admin/inventory` | Inventory Management |

## Payment Methods

- Cash on Delivery
- Demo UPI
- Demo Bank Account Transfer

Payment functionality is implemented for demonstration purposes only. The application does not process real financial transactions or integrate with a live payment gateway.

## Performance Optimization

- Route-based lazy loading
- Code splitting
- React Suspense
- Memoized components and selectors
- TanStack Query caching
- Image lazy loading
- Optimized image assets
- Skeleton loading
- Responsive layouts

## Security

- Firebase Authentication
- Protected routes
- Role-based admin access
- Firestore security rules
- Form validation
- Customer-specific order access

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Check code quality |

## Future Enhancements

- Real payment gateway integration
- Backend API integration
- Automated inventory updates
- Customer review submission
- Email notifications
- Real-time order tracking
- Automated testing
- Further performance optimization

## Project Purpose

ShopNest was developed as a hands-on learning project to strengthen React development, state management, authentication, database integration, component architecture and modern frontend development skills.

## Author

Mohammed Muzamil

GitHub: [Oblongpen](https://github.com/Oblongpen)