# 💬 Real-Time Chat Workspace

A premium, full-stack real-time chat application built with **Next.js 14**, **Convex**, and **Clerk**. This project features direct messaging, group chats, real-time presence, and a highly polished UI.

![Next.js](https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![Convex](https://img.shields.io/badge/Convex-FFD200?style=for-the-badge&logo=convex&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)

## ✨ key Features

- **🚀 Real-Time Messaging:** Instant message delivery using Convex's reactive engine (WebSockets).
- **👥 Group Chats:** Create and manage group conversations with multiple participants.
- **🔍 Smart Search:** Effortlessly find users with partial name/email matching.
- **🟢 Presence & Status:** Real-time online/offline indicators and "X is typing..." status.
- **❤️ Message Interactions:** Add emoji reactions to messages and delete your own messages.
- **📱 Responsive Design:** Fully optimized for mobile and desktop views.
- **🔔 Notification System:** Unread message badges and smart auto-scroll for new messages.
- **🎨 Modern UI:** Sleek dark-mode aesthetic built with Tailwind CSS and shadcn/ui.

## 🛠️ Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui.
- **Backend/Database:** Convex (Serverless Backend & Real-time DB).
- **Authentication:** Clerk Auth (JWT Integration with Convex).
- **Icons:** Lucide React.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A Convex account
- A Clerk account

### 1. Clone the repository
```bash
git clone [your-repo-link]
cd assignment-2
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env.local` file in the root directory and add the following:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key
CLERK_JWT_ISSUER_DOMAIN=your_clerk_domain

# Convex
NEXT_PUBLIC_CONVEX_URL=your_convex_url
```

### 4. Run the development server
```bash
# In one terminal, start Convex
npx convex dev

# In another terminal, start Next.js
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📂 Project Structure

- `convex/`: Backend schema, queries, and mutations.
- `src/app/`: Next.js pages and layouts.
- `src/components/chat/`: Core chat components (Sidebar, MessageList, etc.).
- `src/lib/`: Utility functions and helper classes.
- `public/`: Static assets.

## 🛡️ Scalability & Performance

- **Indexing:** Database queries are optimized using Convex indexes (`by_token`, `by_conversation`).
- **Serverless:** Scales automatically to handle thousands of concurrent users.
- **Persistence:** Uses persistent WebSocket connections for sub-100ms message latency.

---
Built with ❤️ for the Internship Selection Challenge.
