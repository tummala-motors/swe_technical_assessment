# Instructions to Run the Project

This guide provides step-by-step instructions to set up and run both the backend and frontend applications.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8 or higher** - For the backend
- **Node.js 18 or higher** - For the frontend
- **npm** - Node package manager (comes with Node.js)
- **PostgreSQL** - Database (required)

## Project Highlights

This vehicle inventory management application includes:

✅ **Smart Table with Expansion** - Display essential info first, expand for details  
✅ **Dynamic Filtering** - Real-time filters for make, model, and year (dynamically populated)  
✅ **Pagination** - Efficient navigation through large vehicle datasets  
✅ **Multi-Part Forms** - Split forms for better user experience  
✅ **Loading States & Notifications** - Clear feedback for all user actions  
✅ **Responsive Design** - Works seamlessly across devices  

## Backend Setup

### Step 1: Navigate to Backend Directory

```bash
cd backend
```

### Step 2: Create Virtual Environment (Recommended)

Create a virtual environment to isolate dependencies:

```bash
python -m venv venv
```

### Step 3: Activate Virtual Environment

**On Windows:**
```bash
venv\Scripts\activate
```

**On macOS/Linux:**
```bash
source venv/bin/activate
```

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp env.example .env
   ```

2. Edit the `.env` file with your configuration:
   ```env
   # PostgreSQL Database Configuration (REQUIRED)
   DATABASE_URL=postgresql://username:password@host:port/database_name

   # Django Settings
   SECRET_KEY=your-secret-key-here
   DEBUG=True
   ALLOWED_HOSTS=localhost,127.0.0.1
   ```

**Important:** The `DATABASE_URL` is **required** and must be set in your `.env` file. The application will not start without it.

**Setting up PostgreSQL:**
- You can use a local PostgreSQL installation
- Or use a cloud service like Supabase, AWS RDS, or Heroku Postgres
- Example format: `postgresql://postgres:password@localhost:5432/vehicle_db`

### Step 6: Run Database Migrations

```bash
python manage.py migrate
```

This will create the necessary database tables in PostgreSQL. Ensure your PostgreSQL database is set up and accessible before running migrations.
Optional if using the database I provided.

### Step 7: Start the Backend Server

```bash
python manage.py runserver
```

The backend API will be available at **http://localhost:8000**

You should see output indicating the server is running:
```
Starting development server at http://127.0.0.1:8000/
```

**Keep this terminal window open** - the backend server needs to keep running.

## Frontend Setup

### Step 1: Open a New Terminal Window

Open a new terminal/command prompt window (keep the backend server running in the first terminal).

### Step 2: Navigate to Frontend Directory

```bash
cd frontend
```

### Step 3: Install Dependencies

```bash
npm install
```

This may take a few minutes to install all packages.

### Step 4: Configure Environment Variables

1. Create a `.env.local` file in the `frontend` directory:
   ```bash
   touch .env.local
   ```
   
   Or create the file manually using your text editor.

2. Add the backend API URL to the file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

**Important:** The `.env.local` file must exist and contain `NEXT_PUBLIC_API_URL` for the frontend to connect to the backend.

### Step 5: Start the Frontend Development Server

```bash
npm run dev
```

The frontend application will be available at **http://localhost:3000**

You should see output indicating the server is running:
```
- ready started server on 0.0.0.0:3000
- Local:        http://localhost:3000
```

## Access the Application

1. Open your web browser
2. Navigate to **http://localhost:3000**
3. You should see the Vehicle Info Table page

## Video Demonstration

A video demonstration of the application is available showing the key features and use cases:

📹 **Video**: [Vehicle Inventory Demonstration](./assets/Tummala-TakeHomeAssignment.mp4)

The video demonstrates:
- Adding a new vehicle using the form
- Vehicle addition reflecting in the vehicle info table
- Navigating to a vehicle's detail page by clicking the preview link
- Table features including filtering, pagination, and row expansion
- User interface and overall application flow

## Key Features & Implementation Highlights

The application includes the following features and implementation details:

### 🎯 Table Features

- **Smart Row Expansion**: Table rows can be expanded to show additional vehicle information. Only essential details are shown initially, with a "See More" option to expand and view complete information. This keeps the table clean and user-friendly.

- **Pagination**: The vehicle table includes full pagination support, allowing users to navigate through large datasets efficiently. Pagination controls are displayed at the bottom of the table.

- **Advanced Filtering**: Comprehensive filtering system allows users to filter vehicles by:
  - **Dynamic Make**: Filter options are dynamically populated based on available data
  - **Dynamic Model**: Model filter options update based on selected make
  - **Dynamic Year**: Year filter options are dynamically generated from available data
  - Multiple filters can be applied simultaneously

### 📝 Form Features

- **Multi-Part Form**: The vehicle creation form is split into multiple parts/sections for better user experience. This prevents overwhelming users with a long form and makes data entry more manageable.

### ⚡ User Experience

- **Loading States**: Loading indicators are displayed during data fetching operations to provide clear feedback to users about ongoing processes.

- **Notifications**: Success and error notifications are shown when:
  - Creating a new vehicle
  - Fetching data
  - Any other important user actions

These features ensure a smooth, intuitive user experience with clear feedback and efficient data management.

## Verification Steps

To verify everything is working correctly:

1. **Backend is running**: Visit http://localhost:8000/getVehiclesInfoTable in your browser - you should see JSON data (or an empty list if no vehicles are in the database)

2. **Frontend is running**: Visit http://localhost:3000 - you should see the application interface

3. **Connection works**: The frontend should be able to fetch data from the backend. Check the browser's developer console (F12) for any errors.


## API Endpoints

The backend provides the following endpoints:

- `GET /getVehiclesInfoTable` - Get list of vehicles (supports pagination and filtering)
- `GET /getVehicleInfo/<vehicle_id>` - Get detailed information for a specific vehicle
- `POST /uploadVehicleInfo` - Create a new vehicle
- `GET /getFilterOptions` - Get available filter options (makes, models, years)

## Project Structure

```
swe_technical_assessment/
├── backend/                  # Django backend
│   ├── config/              # Django project settings
│   ├── vehicles/            # Vehicles app
│   ├── manage.py
│   ├── requirements.txt
│   └── .env                 # Environment variables (create from env.example)
│
└── frontend/                # Next.js frontend
    ├── src/
    │   ├── app/            # Next.js pages
    │   ├── components/     # React components
    │   └── lib/            # API client and utilities
    ├── package.json
    └── .env.local          # Environment variables (create manually)
```

## Additional Notes

### Technical Details

- The backend requires PostgreSQL and `DATABASE_URL` must be set in `.env`
- The application will not start without a valid `DATABASE_URL`
- The `.env` and `.env.local` files are not committed to version control (see `.gitignore`)
- Hot reloading is enabled for both frontend and backend during development

### Implementation Details

- **Dynamic Filters**: Filter options (make, model, year) are fetched dynamically from the API endpoint `/getFilterOptions`, ensuring filters always reflect the current database state
- **Optimized Table Display**: Table expansion shows summary information first, reducing initial load and improving performance
- **Form Validation**: Multi-part form includes validation to ensure data integrity before submission
- **Responsive Design**: The application is designed to work across different screen sizes and devices

---

## Note

**Implementation Tool**: This project was implemented using Cursor AI for code development assistance. However, **all design decisions, planning, architecture choices, feature specifications, and the overall project idea are entirely my OWN**. Cursor was used purely as a development tool for code implementation, similar to how one might use any IDE or development assistant.
