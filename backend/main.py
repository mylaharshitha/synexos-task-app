from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import sqlite3
import uuid

app = FastAPI()

# Enable CORS so the React frontend can communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database Connection Helper
def get_db_connection():
    conn = sqlite3.connect("database.db", check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

# Initialize Database Table [cite: 25]
def init_db():
    conn = get_db_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

init_db()

# Pydantic Models for Data Validation
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = ""
    status: str = "Pending"

class Task(TaskBase):
    id: str
    created_at: str

# API Endpoints
@app.get("/tasks", response_model=List[Task])
def get_tasks():
    conn = get_db_connection()
    tasks = conn.execute("SELECT * FROM tasks").fetchall()
    conn.close()
    return [dict(task) for task in tasks]

@app.post("/tasks", response_model=Task)
def create_task(task: TaskBase):
    if not task.title or not task.title.strip():
        raise HTTPException(status_code=400, detail="Task title cannot be empty") # [cite: 26, 27]
    
    conn = get_db_connection()
    new_id = str(uuid.uuid4())
    created_at = datetime.now().isoformat()
    
    conn.execute(
        "INSERT INTO tasks (id, title, description, status, created_at) VALUES (?, ?, ?, ?, ?)",
        (new_id, task.title.strip(), task.description, task.status, created_at)
    )
    conn.commit()
    
    created_task = conn.execute("SELECT * FROM tasks WHERE id = ?", (new_id,)).fetchone()
    conn.close()
    return dict(created_task)

@app.put("/tasks/{task_id}", response_model=Task)
def update_task(task_id: str, task: TaskBase):
    if not task.title or not task.title.strip():
        raise HTTPException(status_code=400, detail="Task title cannot be empty")
        
    conn = get_db_connection()
    existing_task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    
    if not existing_task:
        conn.close()
        raise HTTPException(status_code=404, detail="Task not found")
        
    conn.execute(
        "UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?",
        (task.title.strip(), task.description, task.status, task_id)
    )
    conn.commit()
    
    updated_task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    return dict(updated_task)

@app.delete("/tasks/{task_id}")
def delete_task(task_id: str):
    conn = get_db_connection()
    existing_task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    
    if not existing_task:
        conn.close()
        raise HTTPException(status_code=404, detail="Task not found")
        
    conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return {"message": "Task deleted successfully"}