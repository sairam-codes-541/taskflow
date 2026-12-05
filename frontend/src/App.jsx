import { useEffect, useState } from 'react'
import './App.css'
import api from './api/axios';

function App() {

  const[projects,setProjects] = useState([]);
  const[name,setName]= useState("");
  const[description,setDescription]=useState("");
  const[status,setStatus]= useState("active");

  const[editingId,setEditingId] = useState(null)

  const[error,setError] =useState("");
  const[loading,setLoading]= useState(true)

  useEffect(()=>{
    fetchProjects();
  },[])

  const fetchProjects = async()=>{
    

    try{
      const response = await  api.get("projects/")
      setProjects(response.data)
    }catch(error){
      setError("Failed to fetch projects");
      console.log(error)
    }finally{
      setLoading(false)
    }

    
  }

  const handleSubmit = async (event) =>{
    event.preventDefault()
    const projectData = {name,description,status}

    try{
      if(editingId){
        await api.put(`projects/${editingId}/`,projectData);
      }
      else{
      await api.post("projects/",projectData)
      }
     
     

     setName("")
     setDescription("")
     setStatus("active")
     setEditingId(null)
     fetchProjects();
    }
    catch(error){
      setError("failed to create project")
      console.log(error)
    }
    
    
  }
  const handleDelete = async(id)=>{
    const confirm = window.confirm("Are you sure you want to delete this project ?")
    if (!confirm) return



    try{
      await api.delete(`projects/${id}/`)
      fetchProjects();
    }
    catch(error){
      setError("faled to delete product")
      console.log(error)
    }

  }
  const handleEdit = (project)=>{
    setEditingId(project.id)
    setName(project.name)
    setDescription(project.description)
    setStatus(project.status)

  }

  if(loading) return <h2>Loading Projects....</h2>
  
  return (
     <div>
      <h1> TaskFlow </h1>
      <h3>Create a project</h3>
      <form onSubmit={handleSubmit}>
        <input type='text'
              value={name}
              placeholder='Enter project name'
              onChange={(event)=>(setName(event.target.value))}
              required />
              <br /> <br/>
        <textarea
          value={description}
          placeholder='project description'
          onChange={(event)=>(setDescription(event.target.value))} />
          <br/><br/>

        <select
          value={status}
          onChange={(event)=>(setStatus(event.target.value))}>
          <option value='active'>Active</option>
          <option value='on-hold'>On-hold</option>
          <option value='completed'>Completed</option>
        </select> 
        <br/>
        <button type='submit'>{ editingId ? ("Update Project"):("Create Project")} </button> <br/><br/>
        {editingId  &&   (<button type='button' onClick={()=>{
          setName("");
          setEditingId(null);
          setDescription("");
          setStatus("active");
          }}>Cancel Edit</button>)}

      </form>

      {error && <p>{error}</p>}

      <h2>ALL PROJECTS</h2>
      { projects.length === 0 ? 
      (<p>NO PROJECTS ARE THERE</p>)
      :( projects.map((project) => (
        <div key={project.id}>
        
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <p>Status: {project.status}</p>
        <button onClick={()=>handleEdit(project)}>Edit</button>
        <button onClick={()=>handleDelete(project.id)}>Delete</button>
        </div>
      ))

      ) }
     </div>
  )
}

export default App
