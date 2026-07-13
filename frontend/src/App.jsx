import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:8000/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');
  
  const [formData, setFormData] = useState({ id: null, title: '', description: '', status: 'Pending' });

  // Fetch Tasks
  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Create or Update Task
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Title cannot be empty');
      return;
    }

    const method = formData.id ? 'PUT' : 'POST';
    const url = formData.id ? `${API_URL}/${formData.id}` : API_URL;

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          status: formData.status
        })
      });

      if (!response.ok) throw new Error('Failed to save task');
      
      setFormData({ id: null, title: '', description: '', status: 'Pending' });
      fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit Task Hook
  const handleEdit = (task) => {
    setFormData({ id: task.id, title: task.title, description: task.description, status: task.status });
  };

  // Delete Task
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete task');
      fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Filter Logic
  const filteredTasks = filter === 'All' 
    ? tasks 
    : tasks.filter(task => task.status === filter);

  return (
    <div className="app-container">
      <h1 className="app-title">Task Management</h1>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="task-form">
        <input 
          type="text" 
          name="title" 
          value={formData.title} 
          onChange={handleInputChange} 
          placeholder="Task Title (Required)" 
          required 
          className="form-input"
        />
        <textarea 
          name="description" 
          value={formData.description} 
          onChange={handleInputChange} 
          placeholder="Task Description" 
          className="form-input"
          rows="2"
        />
        <select 
          name="status" 
          value={formData.status} 
          onChange={handleInputChange} 
          className="form-input"
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {formData.id ? 'Update Task' : 'Add Task'}
          </button>
          {formData.id && (
            <button 
              type="button" 
              onClick={() => setFormData({ id: null, title: '', description: '', status: 'Pending' })} 
              className="btn btn-secondary"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="filter-container">
        <strong>Filter by: </strong>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
          <option value="All">All</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-state">Loading tasks...</div>
      ) : (
        <div className="task-list">
          {filteredTasks.length === 0 ? (
            <p className="empty-state">No tasks found. Add one above!</p>
          ) : (
            filteredTasks.map(task => (
              <div key={task.id} className="task-card">
                <div className="task-header">
                  <h3 className="task-title">{task.title}</h3>
                  <span className={`status-badge status-${task.status.replace(' ', '-')}`}>
                    {task.status}
                  </span>
                </div>
                <p className="task-description">{task.description}</p>
                <div className="task-actions">
                  <button onClick={() => handleEdit(task)} className="btn-small btn-edit">Edit</button>
                  <button onClick={() => handleDelete(task.id)} className="btn-small btn-delete">Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;