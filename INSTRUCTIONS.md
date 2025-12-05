# Tummala Motors - Vehicle Inventory Management System

A modern, elegant vehicle inventory management system built with Next.js, Flask, and Supabase.

---

## 🎥 Demo Video

<!-- Upload your video to Google Drive, YouTube (unlisted), or Loom and paste the link below -->
[Watch the demo video here](https://drive.google.com/file/d/1RNitl1c3pX99tYFdnN98MfiMEeft_HuA/view?usp=drive_link)

> The video demonstrates:
> - Adding a new vehicle using the form
> - Vehicle appearing in the inventory table
> - Navigating to the vehicle's detailed listing page
> - Exploring all features and animations

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15, React 18, TypeScript, Tailwind CSS |
| **Backend** | Python Flask, Flask-CORS |
| **Database** | PostgreSQL (via Supabase) |
| **Storage** | Supabase Storage (for vehicle images) |

---

## 📋 Prerequisites

Before running this project, ensure you have:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.8 or higher) - [Download](https://python.org/)
- **Supabase Account** - [Sign up](https://supabase.com/)

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-forked-repo-url>
cd swe_technical_assessment
```

### 2. Set Up Supabase

1. Create a new project at [Supabase](https://supabase.com/)
2. Create a `vehicles` table with the schema from the CSV data
3. Create a storage bucket named `vehicle_images` (set to public, give polices such as Select, Insert)
4. Copy your **Project URL** and **service_role API key**

### 3. Set Up Backend

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
touch .env
```

Add the following to `backend/.env`:
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
```

Start the backend server:
```bash
python app.py
```

The backend will run at `http://127.0.0.1:5000`

### 4. Set Up Frontend

Open a new terminal:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run at `http://localhost:3000`

---

## 🌐 Accessing the Application

Once both servers are running:

1. Open your browser and go to **http://localhost:3000**
2. You'll see the main inventory page with:
   - Hero slideshow with premium car images
   - Filter cards for vehicle categories
   - Advanced filter options (price slider, year, fuel type, color)
   - Vehicle table with pagination
3. Click **"Add Vehicle"** to add a new vehicle
4. Click **"View"** on any vehicle to see its detailed listing page

---

## 📁 Project Structure

```
swe_technical_assessment/
├── backend/
│   ├── app.py              # Flask API server
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables (not committed)
│
├── frontend/
│   ├── app/
│   │   ├── components/     # React components
│   │   │   ├── Hero.tsx
│   │   │   ├── VehicleGrid.tsx
│   │   │   ├── AddVehicleModal.tsx
│   │   │   └── Navbar.tsx
│   │   ├── vehicles/
│   │   │   └── [id]/
│   │   │       └── page.tsx  # Vehicle detail page
│   │   ├── page.tsx        # Main inventory page
│   │   ├── layout.tsx      # Root layout
│   │   └── globals.css     # Global styles
│   ├── package.json
│   └── next.config.ts
│
├── assets/
│   └── swe_technical_assessment_data.csv
│
├── INSTRUCTIONS.md         # This file
└── README.md              # Original assessment instructions
```

---

## ✨ Features Implemented

### Main Inventory Page
- ✅ Hero section with animated slideshow
- ✅ Category filter cards (All, SUVs, Trucks, Sedans, etc.)
- ✅ Advanced filters (Price range slider, Year, Fuel Type, Color)
- ✅ Vehicle table with sorting and pagination
- ✅ Loading skeleton animations
- ✅ Empty state illustration
- ✅ Add Vehicle modal with:
  - Image upload to Supabase storage
  - Form validation (VIN, required fields)
  - Real-time error feedback

### Vehicle Detail Page
- ✅ Large hero image with gallery
- ✅ Scrollable image sidebar
- ✅ Vehicle specifications
- ✅ About/Description section
- ✅ Features & Equipment list
- ✅ Image slideshow with auto-play
- ✅ Similar vehicles recommendations
- ✅ Smooth scroll animations

### Design & UX
- ✅ Modern black & white classy aesthetic
- ✅ Responsive design
- ✅ Smooth animations and transitions
- ✅ Elegant typography

---

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vehicles` | Get all vehicles |
| POST | `/api/vehicles` | Add a new vehicle |
| POST | `/api/upload-images` | Upload images to storage |
| GET | `/api/health` | Health check |

---

## 🐛 Troubleshooting

### Backend won't start
- Ensure Python virtual environment is activated
- Check `.env` file has correct Supabase credentials
- Run `pip install -r requirements.txt` again

### Frontend errors
- Run `npm install` to ensure all dependencies are installed
- Clear `.next` folder: `rm -rf .next`
- Restart dev server: `npm run dev`

### Database connection issues
- Verify Supabase project is not paused
- Check API keys are correct
- Ensure `vehicles` table exists in Supabase

---

## 📞 Contact

For any questions, please create an issue in this repository.

---

*Built with ❤️ for Tummala Motors*

