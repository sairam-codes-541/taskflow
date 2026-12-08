
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import ProjectTasks from "./ProjectTasks";

function Dashboard() {
  const { logout,user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get("projects/");
      setProjects(response.data);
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

    const projectData = { name, description, status };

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
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description);
    setStatus(project.status);
  };

  const handleCancelEdit = () => {
    setName("");
    setDescription("");
    setStatus("active");
    setEditingId(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) return <h2>Loading Projects...</h2>;



  return (
    <div>
      <div>
        <h1>TaskFlow Dashboard</h1>
        <h2>Welcome to TaskFlow</h2>
        {user && <p>Welcome {user.username}</p>}
        <p>{user?.email}</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
      



      <h1>TaskFlow</h1>

      

      <h3>{editingId ? "Update Project" : "Create a Project"}</h3>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={name}
          placeholder="Enter project name"
          onChange={(event) => setName(event.target.value)}
          required
        />

        <br /><br />

        <textarea
          value={description}
          placeholder="Project description"
          onChange={(event) => setDescription(event.target.value)}
        />

        <br /><br />

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="active">Active</option>
          <option value="on-hold">On-hold</option>
          <option value="completed">Completed</option>
        </select>

        <br />

        <button type="submit">
          {editingId ? "Update Project" : "Create Project"}
        </button>

        {editingId && (
          <button type="button" onClick={handleCancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>

      {error && <p>{error}</p>}

      <h2>ALL PROJECTS</h2>

      {projects.length === 0 ? (
        <p>NO PROJECTS ARE THERE</p>
      ) : (
        projects.map((project) => (
          <div key={project.id}>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <p>Status: {project.status}</p>

            <button onClick={() => handleEdit(project)}>
              Edit
            </button>

            <button onClick={() => handleDelete(project.id)}>
              Delete
            </button>
            <hr />
            <ProjectTasks projectId={project.id} />
          </div>
        ))
      )}
    </div>
  );
}

export default Dashboard;
