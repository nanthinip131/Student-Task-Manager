import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://student-task-manager-jda2.vercel.app/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [loading, setLoading] = useState(true);

  // Load tasks from MongoDB
  async function fetchTasks() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (error) {
      alert("Backend connection failed. Please check server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add Task
  async function addTask() {
    if (!title.trim() || !dueDate) {
      alert("Please enter task title and due date!");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title,
          description,
          dueDate,
          priority,
          status: "Pending"
        })
      });

      if (!response.ok) {
        throw new Error("Task could not be added");
      }

      setTitle("");
      setDescription("");
      setDueDate("");
      setPriority("Medium");

      await fetchTasks();
      alert("Task added successfully!");
    } catch (error) {
      alert(error.message);
    }
  }

  // Complete Task
  async function completeTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: "Completed" })
      });

      if (!response.ok) {
        throw new Error("Could not update task");
      }

      await fetchTasks();
    } catch (error) {
      alert(error.message);
    }
  }

  // Delete Task
  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Could not delete task");
      }

      await fetchTasks();
    } catch (error) {
      alert(error.message);
    }
  }

  const pendingTasks = tasks.filter(
    task => task.status === "Pending"
  );

  const completedTasks = tasks.filter(
    task => task.status === "Completed"
  );

  return (
    <div className="container">

      <header>
        <h1>Student Task Manager</h1>
        <p>Organize your studies. Complete your goals.</p>
      </header>

      <h2>My Dashboard</h2>

      <div className="dashboard">
        <div className="card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="card">
          <h3>Pending Tasks</h3>
          <h2>{pendingTasks.length}</h2>
        </div>

        <div className="card">
          <h3>Completed Tasks</h3>
          <h2>{completedTasks.length}</h2>
        </div>
      </div>

      <div className="task-form">
        <h2>Add New Task</h2>

        <input
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Enter task description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <label>Due Date</label>
        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
        />

        <label>Priority</label>
        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
        >
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <button onClick={addTask}>Add Task</button>
      </div>

      <h2>My Tasks</h2>

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks added yet.</p>
      ) : (
        tasks.map(task => (
          <div className="card" key={task._id}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p>
              Due Date: {new Date(task.dueDate).toLocaleDateString()}
            </p>
            <p>Priority: {task.priority}</p>
            <p>Status: {task.status}</p>

            {task.status === "Pending" && (
              <button onClick={() => completeTask(task._id)}>
                Mark Completed
              </button>
            )}

            <button onClick={() => deleteTask(task._id)}>
              Delete
            </button>
          </div>
        ))
      )}

    </div>
  );
}

export default App;
