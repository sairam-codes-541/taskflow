import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import ProjectTasks from "../components/ProjectTasks";
import {  useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


function ProjectDetails() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("active");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const isOwner = project && user && Number(project.user) === Number(user.id)  


  const[members,setMembers]=useState([]);
  const [membersVersion, setMembersVersion] = useState(0);
  const[memberError, setMemberError]=useState("");
  const[memberMessage, setMemberMessage]=useState("");

  const [memberSearch, setMemberSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searching, setSearching] = useState(false);

  


  const fetchProject = async () => {

    try {
      const response = await api.get(`projects/${projectId}/`);
      setProject(response.data);
      setName(response.data.name);
      setDescription(response.data.description);
      setStatus(response.data.status);
      setDueDate(
          response.data.due_date
            ? response.data.due_date.slice(0, 10)
            : ""
        );
      
    } catch (err) {
      console.error(err);
      setError("Failed to load project.");
    } finally {
      setLoading(false);
    }
  };



  const handleMemberSearch = async (value) => {
      setMemberSearch(value);
      setSelectedUser(null);
      setSearchResults([]);

      if (value.trim().length < 2) return;

      setSearching(true);

      try {
        const response = await api.get("memberships/search-users/", {
          params: {
            project: projectId,
            q: value.trim(),
          },
        });

        setSearchResults(response.data);
      } catch (error) {
        console.error("User search failed:", error);
        setMemberError("Failed to search users.");
      } finally {
        setSearching(false);
      }
    };

    useEffect(() => {
  let isCurrent = true;

  const fetchMembers = async () => {
    setMembers([]);
    setMemberError("");
    setMemberMessage("");

    try {
      const response = await api.get(
        `memberships/?project=${projectId}`
      );

      if (isCurrent) {
        setMembers(response.data.results || response.data);
      }
    } catch (err) {
      console.error("Failed to fetch project members:", err);

      if (isCurrent) {
        setMemberError("Failed to fetch project members.");
      }
    }
  };

  fetchMembers();

  return () => {
    isCurrent = false;
  };
}, [projectId]);
  

 
const handleAddMember = async (e) => {
  e.preventDefault();

   if (!selectedUser) {
    setMemberError("Please select a user first.");
    return;
  }
  setMemberError("");
  setMemberMessage("");

  try {
    await api.post("memberships/", {
      project: Number(projectId),
      user: selectedUser.id,
    });

    setMemberSearch("");
    setSelectedUser(null);
    setSearchResults([]);

    
    setMemberMessage("Member added successfully.");
    const response = await api.get(
      `memberships/?project=${projectId}`
    );
    setMembers(response.data.results || response.data);
    setMembersVersion((version) => version + 1);
  } catch (err) {
    console.error(err);
    setMemberError(
      err.response?.data?.user?.[0] ||
      err.response?.data?.project?.[0] ||
      "Failed to add member."
    );
  }
};

const handleRemoveMember = async (membershipId) => {
  const confirmed = window.confirm(
    "Are you sure you want to remove this member?"
  );

  if (!confirmed) return;

  try {
    await api.delete(`memberships/${membershipId}/`);

    setMemberMessage("Member removed successfully.");
    setMemberError("");

    const response = await api.get(
      `memberships/?project=${projectId}`
    );

    setMembers(response.data.results || response.data);
    setMembersVersion((version) => version + 1);
  } catch (err) {
    console.error("Failed to remove member:", err);
    setMemberError(
      err.response?.data?.detail || "Failed to remove member."
    );
  }
};


  useEffect(() => {
    fetchProject();
  }, [projectId]);


    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            await api.patch(`projects/${projectId}/`, {
            name,
            description,
            status,
            due_date: dueDate || null,
            });

            await fetchProject();
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            setError("Failed to update project.");
        }
        };
    const handleDelete = async () => {
        const confirmed = window.confirm(
            "Are you sure? Deleting this project will permanently delete all its tasks."
        );

        if (!confirmed) return;

        try {
            await api.delete(`projects/${projectId}/`);
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            setError("Failed to delete project.");
        }
        };
  if (loading) return <p>Loading project...</p>;
  if (error) return <p>{error}</p>;
  if (!project) return <p>Project not found.</p>;

  const progress =
    project.total_tasks > 0
      ? Math.round(
          (project.completed_tasks / project.total_tasks) * 100
        )
      : 0;

        
return (
  <div className="project-details-page">
    <Link to="/dashboard" className="back-to-dashboard">
      ← Back to Dashboard
    </Link>

    <section className="project-details-header">
      <div className="project-heading">
        <div>
          <span className="section-eyebrow">PROJECT OVERVIEW</span>
          {isEditing ? (
            <form onSubmit={handleUpdate} className="project-edit-form">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <label>Project deadline</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>

              <div className="project-header-actions">
                <button type="submit">Save Changes</button>
                <button
                  type="button"
                  onClick={() => {
                    setName(project.name);
                    setDescription(project.description);
                    setStatus(project.status);
                    setIsEditing(false);
                    setDueDate(
                      project.due_date
                        ? project.due_date.slice(0, 10)
                        : ""
                    );
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1>{project.name}</h1>
              <p className="project-description">
                {project.description || "No project description provided."}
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
              <span className={`project-status-badge ${project.status}`}>
                {project.status.replace("_", " ")}
              </span>
            </>
          )}
        </div>

        {isOwner && !isEditing && (
          <div className="project-header-actions">
            <button onClick={() => setIsEditing(true)}>
              Edit Project
            </button>
            <button className="delete-button" onClick={handleDelete}>
              Delete Project
            </button>
          </div>
        )}
      </div>
    </section>
    <section className="project-members-panel">
  <div className="project-tasks-heading">
    <h2>Team Members</h2>
    <p>People collaborating on this project.</p>
  </div>

  {memberError && <p className="error-message">{memberError}</p>}
  {memberMessage && <p className="success-message">{memberMessage}</p>}

  {members.length === 0 ? (
    <p>No team members yet.</p>
  ) : (
    <div className="members-list">
      {members.map((member) => (
        <div className="member-card" key={member.id}>
          <div>
            <strong>{member.username}</strong>
            <p>{member.email}</p>
          </div>

          {isOwner && (
            <button
              className="delete-button"
              onClick={() => handleRemoveMember(member.id)}
            >
              Remove
            </button>
          )}
        </div>
      ))}
    </div>
  )}

    {isOwner && (
      <form onSubmit={handleAddMember} className="add-member-form">
        <label>Search users by username or email</label>

        <input
          type="text"
          value={memberSearch}
          onChange={(e) => handleMemberSearch(e.target.value)}
          placeholder="Enter username or email..."
        />

        {searching && <p>Searching...</p>}

        {searchResults.length > 0 && (
          <div className="member-search-results">
            {searchResults.map((user) => (
              <div
                key={user.id}
                className="member-search-result"
              >
                <div>
                  <strong>{user.username}</strong>
                  <p>{user.email}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedUser(user);
                    setSearchResults([]);
                    setMemberSearch(user.username);
                  }}
                >
                  Select
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedUser && (
          <p>
            Selected: <strong>{selectedUser.username}</strong>
          </p>
        )}

        <button type="submit" disabled={!selectedUser}>
          Add Member
        </button>
      </form>
    )}
  
</section>

    <section className="project-overview-card">
      <div className="project-progress-heading">
        <div>
          <h2>Project Progress</h2>
          <p>Track your project's completion.</p>
        </div>
        <strong>{progress}%</strong>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="project-stat-grid">
        <div className="project-detail-stat">
          <span>Total Tasks</span>
          <strong>{project.total_tasks}</strong>
        </div>

        <div className="project-detail-stat">
          <span>To Do</span>
          <strong>{project.todo_tasks}</strong>
        </div>

        <div className="project-detail-stat">
          <span>In Progress</span>
          <strong>{project.in_progress_tasks}</strong>
        </div>

        <div className="project-detail-stat">
          <span>Completed</span>
          <strong>{project.completed_tasks}</strong>
        </div>
      </div>
    </section>

    <section className="project-tasks-panel">
      <div className="project-tasks-heading">
        <h2>Project Tasks</h2>
        <p>Manage and track tasks belonging to this project.</p>
      </div>

      <ProjectTasks
        projectId={project.id}
        onTasksChanged={fetchProject}
        membersVersion={membersVersion}
      />
    </section>
  </div>
);

}

export default ProjectDetails;