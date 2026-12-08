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

    }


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
        { tasks.length === 0 ? (<p>No tasks are created.</p>):(tasks.map((task)=>(
            <div key={task.id}>
            <h4>{task.title}</h4>
            <p>{task.description}</p>
            <p>Status:{task.status}</p>
            {task.due_date && <p>Due: {task.due_date}</p>}
            <br/>
            <button onClick={()=>{handleEdit(task)}}>Edit task</button>
            <button onClick={()=>{handleDelete(task.id)}}>Delete task</button>
            </div>

        )))}
    </div>
    
  )
}

export default ProjectTasks