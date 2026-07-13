# SynexOS Task Management Application

A full-stack task management application built with FastAPI and React.

## Tech Stack
- **Backend:** Python, FastAPI, SQLite (sqlite3)
- **Frontend:** React (Vite), JavaScript, HTML/CSS

## How to Run the Backend
1. Open a terminal and navigate to the `backend` folder: `cd backend`
2. Install the requirements: `pip install fastapi uvicorn pydantic`
3. Start the server: `uvicorn main:app --reload`
4. The API will be available at `http://localhost:8000`. 
   *(Note: The SQLite database `database.db` will be created automatically on the first run).*

## How to Run the Frontend
1. Open a new terminal and navigate to the `frontend` folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Open the provided localhost link in your browser (usually `http://localhost:5173`).

## Assumptions Made During Development
- The frontend and backend run locally. The frontend hardcodes `http://localhost:8000` as the API URL.
- Dates are stored as ISO 8601 strings in the SQLite database to avoid timezone parsing issues.
- Simple state management (`useState`) is sufficient for this application's scale.