# 🎨 Aryayama Art Gallery

A private, single-admin art gallery built with React, TypeScript, and Convex. This is a production-ready application where only one designated admin can upload, manage, and delete artwork, while all other users have read-only access.

## ✨ Features

### 🔐 Authentication & Authorization
- **Email + OAuth login** via Convex Auth
- **Strict role-based access control**
- **Single admin email**: `sangeethreddychejerla@gmail.com`
- All other users are **view-only**

### 🖼️ Image Management (Admin Only)
- **Upload images** from device
- **AI-powered title generation** using GPT-4.1-nano
- **Manual title editing** with live preview
- **Automatic metadata** (date, month, year)
- **Secure file storage** via Convex

### 🎭 Gallery Experience
- **Year switcher** with "Coming Soon" for future years
- **Month filtering** with visual indicators
- **Responsive grid layout** with hover effects
- **Polaroid-style image preview** with film grain
- **Smooth animations** and transitions

### 🗑️ Content Management (Admin Only)
- **Delete artwork** with confirmation modal
- **Edit titles** inline
- **Instant UI updates**
- **Keyboard shortcuts** (U for upload, Delete for remove)

### 🎨 Design & UX
- **Glassmorphism effects** with backdrop blur
- **Handwritten fonts** for artistic feel
- **Soft shadows** and subtle animations
- **Mobile-responsive** design
- **Apple-level polish**

## 🚀 Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom animations
- **Backend**: Convex (database, auth, file storage)
- **AI**: Built-in OpenAI integration (GPT-4.1-nano)
- **Fonts**: Inter + Kalam (handwritten)

## 📱 Keyboard Shortcuts

- **U** - Open upload modal (admin only)
- **Delete** - Delete current image (admin only)
- **Escape** - Close modals/cancel actions

## 🔒 Security Features

- **Database-level permissions** - Only admin can create/update/delete
- **Frontend role checks** - UI elements hidden for non-admins
- **Secure file uploads** - Direct to Convex storage
- **Authentication required** - No anonymous access

## 🎯 Admin Capabilities

The admin (`sangeethreddychejerla@gmail.com`) can:
- ✅ Upload new artwork
- ✅ Generate AI titles for images
- ✅ Edit artwork titles
- ✅ Delete artwork
- ✅ See admin-only UI elements

## 👥 Viewer Experience

All other users can:
- ✅ Browse the gallery
- ✅ Filter by year and month
- ✅ View polaroid-style previews
- ✅ Enjoy smooth animations
- ❌ Cannot upload, edit, or delete

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Gallery.tsx          # Main gallery with filtering
│   ├── ImageCard.tsx        # Individual image cards
│   ├── ImageModal.tsx       # Polaroid-style preview
│   └── UploadModal.tsx      # Admin upload interface
├── App.tsx                  # Main application
└── index.css               # Styles with custom fonts

convex/
├── schema.ts               # Database schema
├── auth.ts                 # Authentication logic
├── images.ts               # Image CRUD operations
└── router.ts               # HTTP routes
```

## 🎨 Design Philosophy

- **Minimal & Aesthetic** - Clean, artistic interface
- **Polaroid Inspiration** - Nostalgic photo album feel
- **Smooth Interactions** - Subtle hover effects and transitions
- **Creative Studio Vibe** - Professional yet artistic
- **Mobile-First** - Responsive across all devices

## 🔧 Development

The app is built with modern web technologies and follows best practices:

- **Type Safety** - Full TypeScript coverage
- **Real-time Updates** - Convex reactive queries
- **Optimistic UI** - Instant feedback for actions
- **Error Handling** - Graceful error states
- **Performance** - Lazy loading and optimized images

## 🌟 Key Highlights

1. **Single Admin Control** - Strict access control with one designated admin
2. **AI Integration** - Smart title generation for artwork
3. **Beautiful UI** - Polaroid-style previews with handwritten fonts
4. **Real-time** - Live updates across all connected users
5. **Production Ready** - Secure, scalable, and performant

---

**Built with ❤️ for art lovers and creative professionals.**
