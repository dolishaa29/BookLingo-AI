import React from 'react'
import { useState , useEffect} from 'react';

const Register = () => {
    const [formData,setFormData]=useState({
        name:"",
        email:"",
        password:""
    })
    const handleChange=(e)=>{
        setFormData({...formData,[e.target.name]:e.target.value});
    }

    const handleSubmit=async(e)=>{
        e.preventDefault();
        const res=await axios.post("http://localhost:5000/api/user/register",formData);
        console.log(res.data);
        navigate("/login");
    }

  return (
    <div>
      <form onSubmit={handleSubmit}>    

        

         <button type="submit">Register</button>
      </form>
    </div>
  )
}

export default Register