import React from 'react'
import { useState } from 'react'
import api from "../api/axios"
import { useEffect } from 'react'

const ProjectTasks = ({projectId}) => {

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
    const[sortOrder,setSortOrder]=useState("default")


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




    const handleCreateTask=async(e)=>{
        e.preventDefault();
        setError("")
        const taskPayLoad = {
            project: projectId,
            title,
            description,
            status,
            due_date:dueDate || null,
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

           const response = await api.get("tasks/",{
            params:{project : projectId}
           })
           const taskData = Array.isArray(response.data)
                            ? response.data
                            :response.data.results;
           setTasks(Array.isArray(taskData)? taskData:[])
        }catch(error){
            setError("failed to create task.")
            console.error("failed to create task",error)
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
                setDueDate("")
            }
            setTasks((previousTasks)=>
            previousTasks.filter((task)=>task.id !== taskId ));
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

    }

    const filteredTasks = tasks.filter((task)=>{
        const matchesTasks = task.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "all" || task.status === statusFilter;

        return matchesStatus && matchesTasks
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
    {(error) && <p>{error}</p>}


  return (
    <div>
         <h3>{editingId ? "Edit Task" : "Create a Task"}</h3>

        {error && <p>{error}</p>}
        
        <form onSubmit={handleCreateTask}>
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
            <br/>
            <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                />
            <br />
            <button type='submit' >{ editingId ? "Update task":"Create task"}</button>
            {editingId && (
            <button
                    type="button"
                    onClick={() => {
                        setEditingId(null);
                        setTitle("");
                        setDescription("");
                        setStatus("todo");
                    }}
                    >
                    Cancel Edit
            </button>
        )}
        </form>
        <h3>Tasks</h3>
            <input 
            type='text'
            value={searchTerm}
            onChange={(e)=>setSearchTerm(e.target.value)}
            />
            <select
            value={statusFilter}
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
                        <div key={task.id}>
                        <h4>{task.title}</h4>
                        <p>{task.description}</p>
                        <p>Status:{task.status}</p>
                        <p>
                            Due Date: {task.due_date || "No due date"}
                        </p>
                        {isOverDue && <p style={{ color:"red", fontweight:"bold"}}>OverDue</p>}
                        <br/>
                        <button onClick={()=>{handleEdit(task)}}>Edit task</button>
                        <button onClick={()=>{handleDelete(task.id)}}>Delete task</button>
                        </div>

        )})
    )}
    </div>
    
  )
}

export default ProjectTasks