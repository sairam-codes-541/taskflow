import React from 'react'
import { useState } from 'react'
import api from "../api/axios"
import { useEffect } from 'react'

const ProjectTasks = ({projectId, onTasksChanged, membersVersion}) => {

    const[tasks,setTasks]=useState([])
    const[error,setError]=useState("")
    const[loading,setLoading]=useState(true)
    const[title,setTitle]=useState("")
    const[description,setDescription]=useState("")
    const[editingId,setEditingId]=useState(null)
    const[status,setStatus]=useState("todo")
    const[dueDate,setDueDate]=useState("")
    const[searchTerm,setSearchTerm]= useState("")
    const[statusFilter, setStatusFilter]=useState("all")
    const[sortOrder,setSortOrder]=useState("default");
    const[priority,setPriority]=useState("medium");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [members, setMembers] = useState([]);
    const [assignedTo, setAssignedTo] = useState("");
    const [projectOwner, setProjectOwner] = useState(null);


    useEffect(()=>{
        const fetchTasks=async()=>{
        try{
            const response = await api.get("tasks/",{
                params: {project: projectId},
            })
            const taskData = Array.isArray(response.data)
                ? response.data
                : response.data.results;

            setTasks(Array.isArray(taskData) ? taskData : []);
        }
        catch(error){
            setError("Failed to fetch Tasks",{error})
            console.error(error)
        }finally{
            setLoading(false)
        }
        }
        fetchTasks();
       
    },[projectId])

    useEffect(() => {
    const fetchMembers = async () => {
        try {
        const response = await api.get("memberships/", {
            params: { project: projectId },
            });
         const projectResponse = await api.get(`projects/${projectId}/`);

            setProjectOwner({
                id: projectResponse.data.user,
                username: projectResponse.data.owner_username,
            });

        const data = Array.isArray(response.data)
            ? response.data
            : response.data.results;

        setMembers(Array.isArray(data) ? data : []);
        } catch (error) {
        console.error("Failed to fetch project members:", error);
        }
    };

    fetchMembers();
    }, [projectId, membersVersion]);



    const handleCreateTask=async(e)=>{
        e.preventDefault();
        setError("")
        const taskPayLoad = {
            project: projectId,
            title,
            description,
            status,
            due_date:dueDate || null,
            priority,
            assigned_to: assignedTo ? Number(assignedTo) : null,
        };

        try{
            if(editingId){
                await api.put(`tasks/${editingId}/`,taskPayLoad)
            }else{
           await api.post("tasks/",taskPayLoad)
            }
           setDescription("")
           setTitle("")
           setStatus("todo")
           setEditingId(null)
           setDueDate("")
           setPriority("medium")
           setAssignedTo("")

           const response = await api.get("tasks/",{
            params:{project : projectId}
           })
           const taskData = Array.isArray(response.data)
                            ? response.data
                            :response.data.results;
           setTasks(Array.isArray(taskData)? taskData:[])

           if(onTasksChanged){
            await onTasksChanged();
           }
        }catch(error){
            setError("failed to create task.")
            console.error("failed to create task",error)
            console.error("API ERROR:", error.response?.data);
            console.error("STATUS:", error.response?.status);
        }

    }



    const handleDelete=async(taskId)=>{
        const confirmed = window.confirm("are you sure you want to delete this task?")

        if(!confirmed) return;
        try{
            await api.delete(`tasks/${taskId}/`)

            if (editingId === taskId) {
                setEditingId(null);
                setTitle("");
                setDescription("");
                setStatus("todo");
                setDueDate("");
                setPriority("medium");
                setAssignedTo("");
            }
            setTasks((previousTasks)=>
            previousTasks.filter((task)=>task.id !== taskId ));
            if (onTasksChanged) {
                await onTasksChanged();
            }
        }
        catch(error){
            console.error("failed to delete task",error)
            setError("failed to save task")
        }

    }




        const handleEdit=(task)=>{
            
            setEditingId(task.id)
            setTitle(task.title)
            setDescription(task.description)
            setStatus(task.status)
            setDueDate(task.due_date ? task.due_date.slice(0,10) : "")
            setPriority(task.priority || "medium");
            setAssignedTo(task.assigned_to ? String(task.assigned_to) : "");

        }

    const filteredTasks = tasks.filter((task)=>{
        const matchesTasks = task.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "all" || task.status === statusFilter;
        const matachesPriority = priorityFilter === "all" || task.priority === priorityFilter;

        return matchesStatus && matchesTasks && matachesPriority
    })
    const sortedTasks = [...filteredTasks].sort((a,b)=>{
        if(sortOrder === "default") return 0;

        if(!a.due_date && !b.due_date) return 0;
        if(!a.due_date) return 1;
        if(!b.due_date) return -1;

        const dateA = new Date(a.due_date);
        const dateB = new Date(b.due_date);

        if(sortOrder === "soonest"){
            return dateA - dateB
        }
        if(sortOrder === "latest"){
            return dateB - dateA
        }
        return 0

    })


    if (loading) return <p>Loading Tasks.....</p>
    


  return (
    
    <div className="task-section">
         <h3>{editingId ? "Edit Task" : "Create a Task"}</h3>

        
        
        <form className="task-form" onSubmit={handleCreateTask}>
            <input
            type='text'
            value={title}
            placeholder='Enter task title'
            onChange={(e)=>{setTitle(e.target.value)}}
            required
            />
            <br/>
            <textarea
            placeholder='Enter description'
            value={description}
            onChange={(e)=>{setDescription(e.target.value)}}
            
            />
            <br/>
            <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
            >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
            </select>
            <br />
            
            <br/>
            <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                />
            <br />
            <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            </select>
            <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                >
                <option value="">Unassigned</option>

                {members.map((member) => (
                    <option key={member.user} value={member.user}>
                    {member.username}
                    </option>
                ))}
                </select>
                {projectOwner && (
                <option value={projectOwner.id}>
                    {projectOwner.username} (Owner)
                </option>
                )}
            <br/>

            <button type='submit'  className="task-submit-btn" >{ editingId ? "Update task":"Create task"}</button>
            {editingId && (
            <button
                    type="button"
                    onClick={() => {
                        setEditingId(null);
                        setTitle("");
                        setDescription("");
                        setStatus("todo");
                        setPriority("medium")
                        setAssignedTo("")
                    }}
                    className="task-cancel-btn"
                    >
                    Cancel Edit
            </button>
        )}
        </form>
        <h3>Tasks</h3>
        <div className="task-toolbar">
            <input 
            type='text'
            value={searchTerm}
            onChange={(e)=>setSearchTerm(e.target.value)}
            className="task-toolbar"
            placeholder="Search tasks..."
            />
            <select
            value={statusFilter}
            className="task-toolbar"
            onChange={(e)=>setStatusFilter(e.target.value)}
            >
            <option value="all">All Tasks</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            </select>

            <select 
            value={sortOrder}
            onChange={(e)=>setSortOrder(e.target.value)}>
                <option value='default'>Default Order</option>
                <option value="soonest">Due Date: Soonest First</option>
                <option value="latest">Due Date: Latest First</option>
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

        { sortedTasks.length === 0 ? (<p>No tasks are created.</p>):(sortedTasks.map((task)=>{
           const dueDateString = task.due_date
                    ? task.due_date.slice(0, 10)
                    : "";

                    const today = new Date();
                    const todayString = [
                    today.getFullYear(),
                    String(today.getMonth() + 1).padStart(2, "0"),
                    String(today.getDate()).padStart(2, "0"),
                    ].join("-");

                    const isOverDue =
                    dueDateString !== "" &&
                    dueDateString < todayString &&
                    task.status !== "completed";

                    

                return (
                    <div className="task-item" key={task.id}>
                        <h4>{task.title}</h4>
                        <p>{task.description}</p>
                        <span className={`task-status-badge ${task.status}`}>
                        {task.status.replace("_", " ")}
                        </span>
                        <p>
                            Due Date: {task.due_date || "No due date"}
                        </p>
                        {isOverDue && (<span className="overdue-badge">Overdue</span>)}
                       <span className={`priority-badge ${task.priority}`}>
                            {task.priority} Priority
                        </span>
                       <p>
                            Assigned to: {
                                task.assigned_to_username ||
                                members.find(
                                (member) => Number(member.user) === Number(task.assigned_to)
                                )?.username ||
                                (Number(projectOwner?.id) === Number(task.assigned_to)
                                ? projectOwner?.username
                                : null) ||
                                "Unassigned"
                            }
                            </p>
                        <div className="task-actions">
                        <button className="edit-btn" onClick={() => handleEdit(task)}>
                            Edit
                        </button>
                        <button className="delete-btn" onClick={() => handleDelete(task.id)}>
                            Delete
                        </button>
                        </div>
                       
                        </div>
                        

        )})
    )}
    </div>
    
  )
}

export default ProjectTasks