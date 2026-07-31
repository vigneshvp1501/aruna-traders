You are developing a production-grade e-commerce platform.

Understand this workflow before making any code changes.

====================================================
PHASE 1 : DEVELOPMENT
====================================================

During development I use:

- VS Code / Antigravity
- React + TypeScript
- Node.js + Express
- PostgreSQL + Prisma
- Docker
- Docker Compose

Here I create software features such as:

- Authentication
- Admin Dashboard
- Product CRUD
- Category CRUD
- Orders
- Cart
- Wishlist
- Search
- Inventory
- Payment Integration
- Notifications
- Reports

Any software feature requires modifying source code.

Development Flow

Developer
        ↓
VS Code / Antigravity
        ↓
Write Code
        ↓
Test on Localhost
        ↓
Git Commit
        ↓
Git Push

====================================================
PHASE 2 : CI/CD
====================================================

After pushing to GitHub,

CI/CD automatically performs:

1. Install Dependencies

2. Run TypeScript checks

3. Run ESLint

4. Run Tests

5. Build Frontend

6. Build Backend

7. Build Docker Images

8. Push Images to Docker Registry

If any step fails

STOP DEPLOYMENT.

If every step succeeds

Deploy automatically.

====================================================
PHASE 3 : DEPLOYMENT
====================================================

Production Server

Pull latest Frontend Image

Pull latest Backend Image

Run docker compose

Frontend Container starts

Backend Container starts

PostgreSQL Container starts

Docker Volumes remain intact.

====================================================
IMPORTANT
====================================================

Docker Images contain only:

- Source Code
- Dependencies
- Runtime
- Build Artifacts

Docker Images DO NOT contain:

- Customer Orders
- Product Data
- Customer Accounts
- Inventory
- Uploaded Images

Those belong to the database or storage.

====================================================
DATABASE
====================================================

PostgreSQL stores:

Products

Categories

Brands

Users

Orders

Order Items

Inventory

Product Metadata

Image URLs

Example

Product

Name:
Allen Bolt

Price:
20

Stock:
150

Image URL:
/uploads/products/allen-bolt.webp

Only the URL is stored.

NOT the actual image.

====================================================
IMAGE STORAGE
====================================================

Development

backend/uploads/products

Production

AWS S3

The backend serves image URLs.

Frontend never imports images directly from src/assets.

====================================================
PHASE 4 : AFTER DEPLOYMENT
====================================================

This is the most important concept.

Once the website is live,

Developers DO NOT use VS Code to add products.

Business users use the Admin Panel.

Workflow

Admin Login

↓

Dashboard

↓

Products

↓

Add Product

↓

Upload Image

↓

Enter

Name

Price

Stock

Brand

Category

Description

↓

Save

Backend stores:

Image → uploads (development) or AWS S3 (production)

Product Details → PostgreSQL

Customers immediately see the new product.

NO

VS Code

NO

Git

NO

Docker Build

NO

CI/CD

is required.

====================================================
WHEN SHOULD VS CODE BE USED?
====================================================

Only when changing the software itself.

Examples

Add Razorpay

Fix Login Bug

Improve UI

Create New API

Add Wishlist

Improve Search

Add Reports

Modify Business Logic

These require:

VS Code

↓

Git Push

↓

CI/CD

↓

Deploy

====================================================
WHEN SHOULD ADMIN PANEL BE USED?
====================================================

Adding Products

Editing Products

Deleting Products

Changing Prices

Changing Stock

Uploading Images

Managing Categories

Managing Brands

Managing Orders

Managing Customers

These actions should NEVER require editing source code.

====================================================
FINAL GOAL
====================================================

The application should behave like Amazon, Flipkart, Shopify, or Zepto.

Developers maintain the software.

Admins manage the business.

Customers use the website.

Business operations must never require opening VS Code after deployment.
