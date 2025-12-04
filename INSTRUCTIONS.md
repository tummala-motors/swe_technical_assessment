# Vehicle Inventory - Setup Instructions

This guide will help you run the Vehicle Inventory application locally.

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd vehicle-inventory
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

The `.env.example` file already contains the demo Supabase credentials for this project. No changes are needed unless you want to use your own Supabase instance.

### 4. Run the Development Server

```bash
npm run dev
```

The application will start on [http://localhost:3000](http://localhost:3000)

### 5. Open in Browser

Navigate to [http://localhost:3000](http://localhost:3000) to view the application.


## Tech Stack

- **Framework**: Next.js 
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)



**Environment variables not loading**
- Ensure `.env.local` exists in the root directory
- Restart the dev server after creating/modifying `.env.local`

