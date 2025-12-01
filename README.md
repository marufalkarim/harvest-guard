# ?? HarvestGuard

**Reducing Food Loss in Bangladesh through Technology**

HarvestGuard is a mobile-first web application designed to help farmers in Bangladesh reduce post-harvest food loss through real-time weather monitoring, risk prediction, and crop health scanning.

---

## ?? Problem Statement

Bangladesh loses approximately **4.5 million metric tonnes** of food grains annually, costing around **US $1.5 billion** due to:
- Inadequate storage facilities
- Poor handling practices
- Inefficient transportation
- Lack of timely interventions

HarvestGuard addresses **SDG 12.3**: reducing food losses along production and supply chains.

---

##  Features

### A1: Storytelling Landing Page 
- **Bilingual support** (English & Bangla)
- **Visual metaphor**: Data  Warning  Action  Saved
- **Mobile-first design** optimized for low-literacy users
- Smooth animations and modern UI

### A2: Farmer & Crop Management 
- **Farmer Registration**: Email, phone, password with Firebase Authentication
- **Crop Batch Registration**: Paddy/Rice with weight, harvest date, location, storage type
- **Profile & Gamification**: View active/completed batches, achievement badges
- **Data Export**: CSV/JSON export for offline analysis
- **Cloud sync**: Firebase Firestore for multi-device access

### A3: Hyper-Local Weather Integration 
- **Live weather data** (OpenWeatherMap API or mocked)
- **5-day forecast** with temperature, humidity, rain probability
- **Bangla advisories** based on weather + crop data

### A4: Risk Forecasting & ETCL 
- **Estimated Time to Critical Loss (ETCL)** calculation
- **Weather integration** for refined risk predictions
- **Human-readable summaries**: e.g., \"High Risk of Aflatoxin Mold (ETCL: 72 hours)\"
- **Color-coded alerts**:  High,  Medium,  Low

### A5: Crop Health Scanner
- **Image upload** for crop health analysis
- **AI wrapper** (HuggingFace/Teachable Machine ready)
- **Fast mobile performance**: mocked "Fresh/Rotten" results
- **Gemini Vision insights** with actionable recommendations

### AI Assistant & Voice Support
- **Gemini-powered chat** delivering agronomy best practices
- **Voice input** for hands-free farmer support
- **Manual Bangla copy** for core workflows

### Intelligent Farmer Dashboard *(New)*
- **Smart insights** summarising batch risk, storage pressure, and recent activity
- **Regional risk radar** with live map backed by OpenWeather + Gemini analysis
- **One-click refresh** to re-run AI risk assessment per district

---

##  Quick Start

```powershell
# Install dependencies
npm install

# Configure Firebase (required)
# 1. Create a Firebase project at https://console.firebase.google.com/
# 2. Enable Authentication (Email/Password)
# 3. Create a Firestore Database
# 4. Copy your config values and create .env.local:

cp .env.local.example .env.local
# Edit .env.local with your Firebase credentials

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

##  Firebase Setup

### Required Configuration

HarvestGuard uses **Firebase** for authentication and data storage. Create `.env.local` with (risk radar requires a valid `NEXT_PUBLIC_OPENWEATHER_API_KEY`):

```env
# Firebase Configuration (REQUIRED)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Google Services
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_key_here

# Optional APIs
NEXT_PUBLIC_OPENWEATHER_API_KEY=your_openweather_key_here
NEXT_PUBLIC_HUGGINGFACE_API_KEY=your_huggingface_key_here
```

**Get Firebase credentials:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Go to Project Settings > General > Your apps
4. Copy the config values to `.env.local`

**Enable Firebase services:**
- **Authentication**: Enable Email/Password sign-in method
- **Firestore Database**: Create in production mode, add security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /farmers/{farmerId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
    }
    match /batches/{batchId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
    }
  }
}
```

---

##  UI/UX Highlights

- **Tab-based navigation** (Home, Batches, Profile, Weather, Scanner)
- **Mobile bottom nav** + **Desktop top tabs**
- **Gradient animations** and smooth transitions
- **Touch-friendly** buttons (min 44x44px)
- **Built-in Bangla copy** for critical farmer journeys

---

##  Tab Navigation

| Tab | Icon | Purpose |
|-----|------|---------|
| **Home** |  | Landing page & registration |
| **Batches** |  | Register crop batches |
| **Profile** |  | View farmers & batches |
| **Weather** |  | 5-day forecast |
| **Scanner** |  | Crop health analysis |

---

##  Configuration

See `.env.local.example` for all configuration options. Firebase setup is **required** for authentication and data storage.

Without OpenWeatherMap/HuggingFace API keys, the app uses mocked data for those features.

---

##  Tech Stack

- **Framework**: Next.js 16 (React 19)
- **Styling**: Tailwind CSS v4
- **Authentication**: Firebase Auth
- **Database**: Firebase Firestore
- **Deployment**: Vercel-ready

---

##  2-Minute Demo Script

1. **Landing (0:00-0:20)**: Problem statement + Language toggle + Get Started
2. **Registration (0:20-0:40)**: Create account with Firebase Auth
3. **Batches (0:40-1:00)**: Register Paddy batch (stored in Firestore)
4. **Profile (1:00-1:30)**: View risk summaries + Export data
5. **Weather & Scanner (1:30-2:00)**: Check forecast + Upload crop image

---

##  Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Important**: Add all Firebase environment variables to your Vercel project settings:
- Go to Vercel Dashboard > Your Project > Settings > Environment Variables
- Add all `NEXT_PUBLIC_FIREBASE_*` variables from your `.env.local`

---

##  Contributing

Fork  Branch  PR

---

##  License

MIT

---

**Built with  for Bangladesh's farmers**
