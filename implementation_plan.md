# Luxoria Jewelry E-commerce Implementation Plan

Based on the provided PRD and TRD, here is the technical implementation plan for the Luxoria Jewelry E-commerce platform.

## Understanding of the Project

The goal is to build a high-end, catalogue-style jewelry website for a home-based startup. The key differentiator is the **checkout flow**: instead of a payment gateway, the "checkout" generates a pre-filled WhatsApp message containing the cart details and customer info, sending it directly to the owner.

### Key Technical Decisions:
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS.
- **Backend/DB**: Supabase (PostgreSQL, Auth, Storage).
- **State Management**: Zustand (localStorage for the guest cart).
- **Roles**: Anonymous guests (browse & enquire) and Admin (manage products, view enquiries).
- **Core Entities**: Products, Categories, Variants, Images, Enquiries, Profiles (Admin).

## User Review Required

> [!IMPORTANT]
> Please review the phased implementation plan below. Let me know if you would like to adjust the order of operations or if there are any specific design preferences (e.g., color palette, typography) before we begin.

## Open Questions

> [!TIP]
> 1. Do you have a specific UI component library in mind (e.g., Shadcn UI) or should we build bespoke components using Tailwind CSS?
> 2. Have you already created the Supabase project, or should we just mock the Supabase logic for now until you are ready to link it?

## Proposed Changes

### Phase 1: Project Scaffolding & Design System
- Initialize Next.js 14 project with Tailwind CSS and TypeScript.
- Set up essential UI components (Navbar, Footer, Product Cards) using a luxury-focused aesthetic.
- Implement the basic page structure for Storefront (Home, Products, Product Detail, Cart).
- *Mock data will be used initially to perfect the UI.*

### Phase 2: Cart & WhatsApp Integration (Zustand)
- Implement `cart.ts` Zustand store with `localStorage` persistence.
- Build the Cart page and Cart Drawer/Sidebar.
- Implement the Enquiry Form.
- Develop the `buildWhatsAppURL` utility in `lib/whatsapp.ts`.
- Connect the form submission to open the WhatsApp deep link.

### Phase 3: Supabase Configuration
- Initialize Supabase project and connect via `supabase-js`.
- Execute SQL scripts to create tables: `profiles`, `categories`, `products`, `product_variants`, `product_images`, `enquiries`.
- Set up Row Level Security (RLS) policies.
- Configure Supabase Storage bucket (`product-images`).
- Set up database triggers for `updated_at` and `profiles`.

### Phase 4: Admin Panel
- Implement Supabase Auth (Email/Password) for the owner.
- Build protected admin routes (`/admin/*`).
- Create forms to manage categories, products, variants, and images (with Supabase Storage upload).
- Build the Enquiry Log view to track incoming WhatsApp requests.

### Phase 5: Storefront Data Integration
- Replace frontend mock data with live Supabase queries.
- Connect the Home page to fetch featured products and categories.
- Connect the Catalogue page (`/products`) to fetch, filter, and sort products.
- Connect the Product Detail page to fetch variants and images.
- Log enquiries to the Supabase `enquiries` table before opening WhatsApp.

## Verification Plan

### Manual Verification
- Test cart state persistence across page reloads.
- Verify the generated WhatsApp link contains correctly formatted text and encoded URL parameters.
- Verify Supabase RLS policies block unauthorized write access to public tables.
- Validate the mobile responsiveness of the storefront and admin panel.
