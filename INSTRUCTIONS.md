# Vehicle Inventory - Setup Instructions

This guide will help you run the Vehicle Inventory application locally.

## Demo Video

Watch a demonstration of the project here: [https://www.loom.com/share/e146b3a923f94e7088b968902a459989](https://www.loom.com/share/e146b3a923f94e7088b968902a459989)

## Screenshots

<img src="assets/screenshot1.png" width="600" alt="Screenshot 1">
<img src="assets/sceenshot2.png" width="600" alt="Screenshot 2">
<img src="assets/screenshot3.png" width="600" alt="Screenshot 3">
<img src="assets/sceenshot4.png" width="600" alt="Screenshot 4">

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd swe_technical_assessment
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

Fill out the emailed supabase creditials in .env.local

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
- Ensure `.env.local` exists in the `vehicle-inventory` folder
- Restart the dev server after creating/modifying `.env.local`

