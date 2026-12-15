import { useState,useEffect } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";


const Tasks = () => {

    const[tasks,setTasks]=useState([])
    const[error,setError]=useState("")
    const[loading,setLoading]=useState(true)
    const[projects,setProjects]=useState([])
    const[searchTerm,setSearchTerm]=useState("")
    const[statusFilter,setStatusFilter]=useState("all")
    const[sortOrder, setSortOrder] = useState("default");
    const [priorityFilter, setPriorityFilter] = useState("all");
        
    
    
    

    const navigate = useNavigate();
    const{ logout }=useAuth();


    useEffect(()=>{
        const fetchTasks=async()=>{
            try{
                const[taskResponse,projectResponse] = await Promise.all([
                api.get("tasks/"),
                api.get("projects/")
                ])

                const taskData = Array.isArray(taskResponse.data)
                    ?taskResponse.data
                    :taskResponse.data.results
                const projectData = Array.isArray(projectResponse.data)
                    ? projectResponse.data
                    :projectResponse.data.results

               
                setTasks(Array.isArray(taskData)? taskData : [])
                setProjects(Array.isArray(projectData)?projectData:[])
                

            }
            
            catch(error){
                setError("failed to fetch tasks and projects")
                console.error(error)
            }
            finally{
                setLoading(false)
            }  
                  

        }
         fetchTasks();
    },[])
    if (loading) return <p>Loading tasks...</p>;
    if (error) return <p>{error}</p>;

   
   const totalTasks = tasks.length
   const inProgressTasks = tasks.filter((task)=>
        task.status === "in_progress").length
   const completedTasks = tasks.filter((task)=>
        task.status === "completed").length


   const filteredTasks = tasks.filter((task)=>{
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
   })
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

        const handleLogout=()=>{
            logout();
            navigate("/login");
        }
        
  return (
     <div className="dashboard-layout">
    <aside className="sidebar">
      <div className="sidebar-logo">TaskFlow.</div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        <Link to="/dashboard" className="sidebar-link">
          Dashboard
        </Link>

        <Link to="/dashboard" className="sidebar-link">
          Projects
        </Link>

        <Link to="/tasks" className="sidebar-link active">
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
      <div className="all-tasks-page">
        <div className="tasks-page-heading">
          <h1>My Tasks</h1>
          <p>All your tasks across your projects.</p>
        </div>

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
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="default">Default Order</option>
            <option value="soonest">Due Date: Soonest</option>
            <option value="latest">Due Date: Latest</option>
          </select>

          <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
            >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
            </select>
          
        </div>

        {filteredTasks.length === 0 ? (
          <p>No tasks match your search or filter.</p>
        ) : (
          sortedTasks.map((task) => {
            const project = projects.find(
              (project) => project.id === task.project
            );

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const dueDate = task.due_date
              ? new Date(`${task.due_date.slice(0, 10)}T00:00:00`)
              : null;

            const isOverdue =
              dueDate &&
              dueDate < today &&
              task.status !== "completed";

            return (
              <div className="all-task-card" key={task.id}>
                <h3>{task.title}</h3>
                <p>Project: {project?.name || "Unknown project"}</p>

                <p>
                  Status:{" "}
                  <span className={`task-status-badge ${task.status}`}>
                    {task.status.replace("_", " ")}
                  </span>
                </p>

                <p>
                  Due date: {task.due_date || "No due date"}
                  {isOverdue && (
                    <span className="overdue-badge">Overdue</span>
                  )}
                </p>
                <span className={`priority-badge ${task.priority}`}>
                    {task.priority} Priority
                </span>
                <p>
                  Assigned to: {task.assigned_to_username || "Unassigned"}
                </p>
              </div>
            );
          })
        )}
      </div>
    </main>
  </div>
  )
}

export default Tasks