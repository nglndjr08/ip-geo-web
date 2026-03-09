import { useState } from "react";
import axios from "axios";

export default function Login(){

const [email,setEmail] = useState("");
const [password,setPassword] = useState("");

const login = async () => {

try{

const res = await axios.post(
"http://localhost:8000/api/login",
{email,password}
)

localStorage.setItem("token",res.data.message)

window.location.reload()

}catch{

alert("Invalid login")

}

}

return(

<div>

<h2>Login</h2>

<input
placeholder="Email"
onChange={(e)=>setEmail(e.target.value)}
/>

<input
type="password"
placeholder="Password"
onChange={(e)=>setPassword(e.target.value)}
/>

<button onClick={login}>Login</button>

</div>

)

}