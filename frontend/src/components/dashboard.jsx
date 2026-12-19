
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import ProjectTasks from "./ProjectTasks";
import { Link } from "react-router-dom";



function Dashboard() {
  const { logout,user } = useAuth();
  const isProjectOwner = (project) =>
  Number(project.user) === Number(user?.id);
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 6;
  

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get("projects/");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results;
      setProjects(Array.isArray(data) ? data : []);
      setCurrentPage(1);
    } catch (error) {
      setError("Failed to fetch projects");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const projectData = { name, description, status,due_date: dueDate || null, };

    try {
      if (editingId) {
        await api.put(`projects/${editingId}/`, projectData);
      } else {
        await api.post("projects/", projectData);
      }

      setName("");
      setDescription("");
      setStatus("active");
      setEditingId(null);
      setDueDate("");

      await fetchProjects();
    } catch (err) {
      setError("Failed to save project",err);
      console.log(err);
      console.log(err.data)
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`projects/${id}/`);
      await fetchProjects();
    } catch (error) {
      setError("Failed to delete project");
      console.log(error);
    }
  };

  const handleEdit = (project) => {
    if (!isProjectOwner(project)) return;
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description);
    setStatus(project.status);
    setDueDate(project.due_date ? project.due_date.slice(0,10):"");
  };

  const handleCancelEdit = () => {
    setName("");
    setDescription("");
    setStatus("active");
    setEditingId(null);
    setDueDate(null)
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) return <h2>Loading Projects...</h2>;


  const today = new Date();
today.setHours(0, 0, 0, 0);

const nextWeek = new Date(today);
nextWeek.setDate(today.getDate() + 7);

const activeProjects = projects.filter(
  (project) => project.status === "active"
).length;

const completedProjects = projects.filter(
  (project) => project.status === "completed"
).length;

const overdueProjects = projects.filter((project) => {
  if (!project.due_date || project.status === "completed") return false;

  const deadline = new Date(project.due_date.slice(0, 10) + "T00:00:00");

  return deadline < today;
}).length;

const upcomingProjects = projects.filter((project) => {
    if (!project.due_date || project.status === "completed") return false;

const deadline = new Date(project.due_date.slice(0, 10) + "T00:00:00");

    return deadline >= today && deadline <= nextWeek;
  }).length;

const projectsWithoutDeadline = projects.filter(
    (project) => !project.due_date
  ).length;
const totalPages = Math.ceil(projects.length / projectsPerPage);

const startIndex = (currentPage - 1) * projectsPerPage;

const currentProjects = projects.slice(
  startIndex,
  startIndex + projectsPerPage
);
  return (
    <div className="dashboard-layout">
    <aside className="sidebar">
      <div className="sidebar-logo">TaskFlow.</div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        <a href="#overview" className="sidebar-link active">
          Dashboard
        </a>
        <a href="#projects" className="sidebar-link">
          Projects
        </a>
        <Link to="/tasks" className="sidebar-link">
          Tasks
        </Link>
      </nav>
      <div className="sidebar-bottom">
        <button className="sidebar-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
    <main className="dashboard-main">
    <header className="topbar">
      <h2>Workspace</h2>
      <div className="topbar-user">
        <strong>{user?.username}</strong>
        <span>{user?.email}</span>
      </div>
    </header>

    <section className="dashboard-content" id="overview">

    <div className="dashboard-heading">
  <h1>Dashboard</h1>
        <p>Manage your projects and track your progress.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Projects</h3>
          <p>{projects.length}</p>
        </div>

        <div className="stat-card">
          <h3>Active Projects</h3>
          <p>{activeProjects}</p>
        </div>

        <div className="stat-card">
          <h3>Completed Projects</h3>
          <p>{completedProjects}</p>
        </div>
        <div className="stat-card">
        <h3>Overdue Projects</h3>
        <p>{overdueProjects}</p>
      </div>

      <div className="stat-card">
        <h3>Upcoming Deadlines</h3>
        <p>{upcomingProjects}</p>
      </div>

      <div className="stat-card">
        <h3>No Deadline</h3>
        <p>{projectsWithoutDeadline}</p>
      </div>
      </div>
      

      

      <div className="content-section">
        <h2>{editingId ? "Edit project" : "Create a project"}</h2>

  <form className="project-form" onSubmit={handleSubmit}>

     
        <input
          type="text"
          value={name}
          placeholder="Enter project name"
          onChange={(event) => setName(event.target.value)}
          required
        />

        

        <textarea
          value={description}
          placeholder="Project description"
          onChange={(event) => setDescription(event.target.value)}
        />
        <label>Project deadline</label>
        <input
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
    
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="active">Active</option>
          <option value="on-hold">On_hold</option>
          <option value="completed">Completed</option>
        </select>


        

        <button type="submit">
          {editingId ? "Update Project" : "Create Project"}
        </button>

        {editingId && (
          <button type="button" onClick={handleCancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>
      </div>

      {error && <p>{error}</p>}

      <div className="content-section" id="projects">
      <h2>Projects</h2>

      {projects.length === 0 ? (
        <p>No projects yet. Create your first project.</p>
      ) : (
        <div className="projects-grid">
          {currentProjects.map((project) => (
          <div key={project.id} className="project-card">
            <div className="project-card-header">
              <Link
                to={`/projects/${project.id}`}
                className="project-title-link"
              >
                <h3>{project.name}</h3>
              </Link>

              <span className={`status-badge ${project.status}`}>
                {project.status}
              </span>
              <span className={`role-badge ${isProjectOwner(project) ? "owner" : "member"}`}>
                {isProjectOwner(project) ? "Owner" : "Member"}
              </span>
            </div>

            <p className="project-description">
              {project.description || "No description provided."}
            </p>
            <div className="project-deadline">
            <strong>Deadline:</strong>{" "}
            {project.due_date
              ? new Date(project.due_date.slice(0, 10) + "T00:00:00").toLocaleDateString()
              : "No deadline set"}
          </div>
            {project.due_date &&
            new Date(`${project.due_date.slice(0, 10)}` + "T00:00:00") < new Date(new Date().setHours(0, 0, 0, 0)) &&
            project.status !== "completed" && (
              <span className="overdue-badge">Overdue</span>
            )}
            
            <div className="project-progress">
              <div className="progress-header">
                <span>Project Progress</span>
                <span>
                  {project.total_tasks > 0
                    ? Math.round(
                        (project.completed_tasks / project.total_tasks) * 100
                      )
                    : 0}%
                </span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${
                      project.total_tasks > 0
                        ? (project.completed_tasks / project.total_tasks) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
              <div className="project-task-stats">
                <div className="task-stat">
                  <span>Total</span>
                  <strong>{project.total_tasks}</strong>
                </div>

                <div className="task-stat">
                  <span>To Do</span>
                  <strong>{project.todo_tasks}</strong>
                </div>

                <div className="task-stat">
                  <span>In Progress</span>
                  <strong>{project.in_progress_tasks}</strong>
                </div>

                <div className="task-stat">
                  <span>Completed</span>
                  <strong>{project.completed_tasks}</strong>
                </div>
              </div>

              <p>
                {project.completed_tasks} of {project.total_tasks} tasks completed
              </p>
            </div>

            {isProjectOwner(project) && (
            <>
              <button onClick={() => handleEdit(project)}>
                Edit
              </button>

              <button
                className="delete-button"
                onClick={() => handleDelete(project.id)}
              >
                Delete
              </button>
            </>
          )}
            <hr />
            <ProjectTasks projectId={project.id} onTasksChanged={fetchProjects} />
          </div>
               ))}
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
        
      )}
      </div>
    </section>
    </main>
  </div>
);
}

export default Dashboard;
