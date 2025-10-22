# Vidmkr.ai - AI-Powered Video Creation Platform

A modern, full-stack video creation platform built with Next.js, featuring AI-powered text-to-speech, media search, and automated video rendering.

## 🚀 Features

### Core Functionality
- **AI Video Creation**: Transform text into professional videos
- **Text-to-Speech**: ElevenLabs integration for natural voice generation
- **Media Search**: Multi-source stock photo/video search (Pexels, Unsplash, Pixabay)
- **Video Rendering**: Automated video generation with FFmpeg
- **Project Management**: Create, edit, and manage video projects

### Authentication & Billing
- **NextAuth.js**: Secure authentication with multiple providers
- **Stripe Integration**: Subscription management and payment processing
- **Plan-based Access**: Free, Standard, and Premium tiers
- **Usage Tracking**: Monitor render minutes and project limits

### Technical Stack
- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL (Neon)
- **Storage**: Backblaze B2 (S3-compatible)
- **AI Services**: ElevenLabs TTS
- **Media APIs**: Pexels, Unsplash, Pixabay
- **Payments**: Stripe

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Stripe account
- ElevenLabs account
- Pexels API key

### Environment Variables
Create a `.env.local` file with the following variables:

```env
# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/vidmkr

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe Price IDs
NEXT_PUBLIC_STRIPE_PRICE_STANDARD_MONTHLY=price_...
NEXT_PUBLIC_STRIPE_PRICE_STANDARD_YEARLY=price_...
NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_MONTHLY=price_...
NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_YEARLY=price_...

# Storage (Backblaze B2)
S3_ENDPOINT=https://s3.us-west-004.backblazeb2.com
S3_REGION=us-west-004
S3_ACCESS_KEY_ID=your_key_id
S3_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET=your_bucket_name

# AI Services
ELEVENLABS_API_KEY=sk_...

# Media APIs
PEXELS_API_KEY=your_pexels_key
UNSPLASH_ACCESS_KEY=your_unsplash_key
PIXABAY_API_KEY=your_pixabay_key
```

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vidmkr
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Set up Stripe webhooks** (for production)
   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

## 📁 Project Structure

```
vidmkr/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication
│   │   ├── billing/       # Billing management
│   │   ├── checkout/      # Stripe checkout
│   │   ├── media/         # Media search
│   │   ├── projects/      # Project management
│   │   ├── render/        # Video rendering
│   │   └── tts/           # Text-to-speech
│   ├── auth/              # Auth pages
│   ├── dashboard/         # User dashboard
│   ├── pricing/           # Pricing page
│   └── projects/          # Project editor
├── components/             # React components
├── lib/                   # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   ├── db.ts             # Prisma client
│   ├── stripe.ts         # Stripe configuration
│   └── storage.ts        # S3 storage utilities
├── prisma/               # Database schema
└── public/               # Static assets
```

## 🎯 Key Features

### Media Search Integration
- **Primary**: Pexels (high-quality photos and videos)
- **Secondary**: Unsplash (professional photos)
- **Fallback**: Pixabay (free stock content)
- **Custom Library**: Your own image database

### Subscription Plans
- **Free**: 3 projects, 5 scenes, 10 minutes, 720p, watermarked
- **Standard**: 50 projects, 20 scenes, 300 minutes, 1080p, no watermark
- **Premium**: Unlimited projects/scenes, 1000 minutes, 4K, no watermark

### Video Rendering
- **Current**: Placeholder MP4 generation for testing
- **Planned**: FFmpeg-based rendering for real videos
- **Storage**: S3-compatible cloud storage
- **Formats**: MP4 output with configurable resolution

## 🧪 Testing

### Stripe Testing
Use Stripe test cards:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`

### Webhook Testing
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Manual Deployment
1. Build the application: `npm run build`
2. Start production server: `npm start`
3. Set up reverse proxy (nginx/Apache)
4. Configure SSL certificates

## 📝 API Documentation

### Authentication
- `POST /api/auth/signin` - User sign in
- `GET /api/auth/session` - Get current session

### Projects
- `GET /api/projects` - List user projects
- `POST /api/projects` - Create new project
- `PUT /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project

### Media Search
- `GET /api/media/search?query=nature&category=all` - Search media

### Text-to-Speech
- `POST /api/tts` - Generate speech from text

### Video Rendering
- `POST /api/render` - Render video from project

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js** - React framework
- **Stripe** - Payment processing
- **ElevenLabs** - AI voice synthesis
- **Pexels** - Stock media API
- **Prisma** - Database ORM
- **Tailwind CSS** - Styling framework