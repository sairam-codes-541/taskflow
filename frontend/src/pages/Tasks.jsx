
import { useState, useEffect } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("default");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 10;

  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const [taskResponse, projectResponse] = await Promise.all([
          api.get("tasks/"),
          api.get("projects/"),
        ]);

        const taskData = Array.isArray(taskResponse.data)
          ? taskResponse.data
          : taskResponse.data.results;

        const projectData = Array.isArray(projectResponse.data)
          ? projectResponse.data
          : projectResponse.data.results;

        setTasks(Array.isArray(taskData) ? taskData : []);
        setProjects(Array.isArray(projectData) ? projectData : []);
      } catch (error) {
        setError("Failed to fetch tasks and projects.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, priorityFilter, sortOrder]);

  if (loading) return <p>Loading tasks...</p>;
  if (error) return <p>{error}</p>;

  const totalTasks = tasks.length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" || task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortOrder === "default") return 0;
    if (!a.due_date && !b.due_date) return 0;
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;

    if (sortOrder === "soonest") {
      return new Date(a.due_date) - new Date(b.due_date);
    }

    if (sortOrder === "latest") {
      return new Date(b.due_date) - new Date(a.due_date);
    }

    return 0;
  });

  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);
  const startIndex = (currentPage - 1) * tasksPerPage;

  const currentTasks = sortedTasks.slice(
    startIndex,
    startIndex + tasksPerPage
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="all-tasks-page">

      <Link to="/dashboard" className="back-to-dashboard">
        ← Back to Dashboard
      </Link>

      <div className="tasks-page-heading">
        <h1>All Tasks</h1>
        <p>Manage and track all your tasks in one place.</p>
      </div>

      <button onClick={handleLogout}>Logout</button>

      <div className="task-summary">
        <div className="summary-card">
          <h3>Total Tasks</h3>
          <p>{totalTasks}</p>
        </div>

        <div className="summary-card">
          <h3>In Progress</h3>
          <p>{inProgressTasks}</p>
        </div>

        <div className="summary-card">
          <h3>Completed</h3>
          <p>{completedTasks}</p>
        </div>
      </div>

      <div className="task-toolbar">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="all">All Priorities</option>
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="default">Default Order</option>
          <option value="soonest">Due Date: Soonest</option>
          <option value="latest">Due Date: Latest</option>
        </select>
      </div>

      <div className="all-tasks-list">
        {filteredTasks.length === 0 ? (
          <p>No tasks match your search or filter.</p>
        ) : (
          currentTasks.map((task) => {
            const project = projects.find(
              (project) => project.id === task.project
            );

            const isOverdue =
              task.due_date &&
              new Date(task.due_date) < new Date() &&
              task.status !== "completed";

            return (
              <div className="all-task-card" key={task.id}>
                <h3>{task.title}</h3>

                <p>{task.description}</p>

                <p>
                  Status:
                  <span className={`task-status-badge ${task.status}`}>
                    {task.status.replace("_", " ")}
                  </span>
                </p>

                <p>
                  Priority:
                  <span className={`priority-badge ${task.priority}`}>
                    {task.priority}
                  </span>
                </p>

                <p>
                  Project: {project ? project.name : "Unknown project"}
                </p>

                {task.due_date && (
                  <p>
                    Due: {new Date(task.due_date).toLocaleDateString()}

                    {isOverdue && (
                      <span className="overdue-badge">Overdue</span>
                    )}
                  </p>
                )}

                {task.assigned_to_username && (
                  <p>Assigned to: {task.assigned_to_username}</p>
                )}

                <Link to={`/projects/${task.project}`}>
                  View Project
                </Link>
              </div>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage((page) => page - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}

    </div>
  );
};

export default Tasks;
