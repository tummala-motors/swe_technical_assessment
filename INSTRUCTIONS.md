# Tummala Motors - Setup and Run Instructions

This project consists of a FastAPI backend and a Next.js frontend for managing vehicle listings.

## Video Tutorial

<!-- Option 1: YouTube/Vimeo Embed (recommended for hosted videos) -->
<iframe width="560" height="315" src="https://drive.google.com/file/d/1Cl4_afZ0E4hdJp3kmUkTcjsZ7kWPxe-Z/view?usp=sharing" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

<!-- Option 2: Local video file (place video in project and reference it) -->
<!-- <video width="560" height="315" controls>
  <source src="path/to/your/video.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video> -->

<!-- Option 3: Direct link to video file -->
<!-- [Watch Setup Tutorial](path/to/your/video.mp4) -->

## Prerequisites

- **Python 3.8+** (for backend)
- **Node.js 18+** and **npm** (for frontend)
- **PostgreSQL database** (local or remote, e.g., Supabase)
- **Git** (to clone the repository)

## Database Setup

1. **Set up a PostgreSQL database** (local or cloud service like Supabase)

2. **Create the vehicles table** with the following minimum schema:
   ```sql
   CREATE TABLE public.vehicles (
       vin VARCHAR PRIMARY KEY,
       manufacturer VARCHAR NOT NULL,
       model VARCHAR NOT NULL,
       description TEXT NOT NULL,
       image_urls TEXT[] DEFAULT '{}',
       created_at TIMESTAMP DEFAULT NOW(),
       updated_at TIMESTAMP DEFAULT NOW()
   );
   ```

   Note: The seed script supports additional optional columns. See `backend/scripts/seed.py` for details.

## Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment** (recommended):
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - On Windows:
     ```bash
     venv\Scripts\activate
     ```
   - On macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Set up environment variables:**
   Create a `.env` file in the `backend/` directory:
   ```env
   DATABASE_URL=postgresql://user:password@host:port/database
   ```
   
   For Supabase, your DATABASE_URL will look like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```

6. **Seed the database** (optional, to populate with sample data):
   ```bash
   python scripts/seed.py
   ```
   
   This will read from `assets/swe_technical_assessment_data.csv` and populate the database.

7. **Run the backend server:**
   ```bash
   uvicorn app.main:app --reload
   ```
   
   The API will be available at `http://localhost:8000`
   
   - API documentation: `http://localhost:8000/docs`
   - Health check: `http://localhost:8000/health`

## Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env.local` file in the `frontend/` directory:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   
   The frontend will be available at `http://localhost:3000`

## Running the Full Application

1. **Start the backend** (in one terminal):
   ```bash
   cd backend
   # Activate virtual environment if using one
   uvicorn app.main:app --reload
   ```

2. **Start the frontend** (in another terminal):
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open your browser** and navigate to `http://localhost:3000`

## API Endpoints

- `GET /health` - Health check endpoint
- `GET /vehicles` - List all vehicles
- `GET /vehicles/{vin}` - Get vehicle details by VIN
- `POST /vehicles` - Create a new vehicle

## Troubleshooting

### Backend Issues

- **"DATABASE_URL is not set"**: Make sure you've created the `.env` file in the `backend/` directory with your database connection string.
- **Connection errors**: Verify your DATABASE_URL is correct and that your database is accessible.
- **Module not found**: Ensure you've installed all dependencies with `pip install -r requirements.txt`.

### Frontend Issues

- **"NEXT_PUBLIC_API_BASE_URL is not set"**: Create a `.env.local` file in the `frontend/` directory with the API base URL.
- **CORS errors**: The backend is configured to allow requests from `http://localhost:3000`. If you're using a different port, update the CORS settings in `backend/app/main.py`.
- **Module not found**: Run `npm install` in the frontend directory.

### Database Issues

- **Table doesn't exist**: Run the SQL schema creation script to create the vehicles table.
- **Seed script fails**: Ensure the CSV file exists at `assets/swe_technical_assessment_data.csv` relative to the project root.

## Production Build

### Backend
```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## Project Structure

```
swe_technical_assessment/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application
│   │   ├── db.py            # Database connection
│   │   └── model.py         # Pydantic models
│   ├── scripts/
│   │   └── seed.py          # Database seeding script
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js app directory
│   │   ├── components/      # React components
│   │   └── lib/            # Utilities and API client
│   └── package.json        # Node.js dependencies
└── assets/
    └── swe_technical_assessment_data.csv  # Sample data
```

