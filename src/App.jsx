import { useEffect, useState } from "react";
import axios from "axios";

export default function Home(){

const [ip,setIp] = useState("");
const [geo,setGeo] = useState(null);
const [history,setHistory] = useState([]);
const [selected,setSelected] = useState([]);

const ipRegex =
/^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/;

const fetchGeo = async(address="") => {

try{

const url = address
? `https://ipinfo.io/${address}/geo`
: `https://ipinfo.io/geo`;

const res = await axios.get(url);

setGeo(res.data);

if(address){
setHistory(prev => [...prev,address]);
}

}catch{

alert("Invalid IP address")

}

};

useEffect(()=>{
fetchGeo();
},[])

const searchIP = () => {

if(!ipRegex.test(ip)){
alert("Invalid IP address")
return
}

fetchGeo(ip)

}

const clearSearch = () => {

setIp("")
fetchGeo()

}

const toggleSelect = (value) => {

if(selected.includes(value)){
setSelected(selected.filter(v => v !== value))
}else{
setSelected([...selected,value])
}

}

const deleteSelected = () => {

setHistory(history.filter(ip => !selected.includes(ip)))
setSelected([])

}

return(

<div style={{padding:"40px"}}>

<h2>IP Geolocation</h2>

<input
value={ip}
onChange={(e)=>setIp(e.target.value)}
placeholder="Enter IP address"
/>

<button onClick={searchIP}>
Search
</button>

<button onClick={clearSearch}>
Clear
</button>

{geo && (

<div style={{marginTop:"20px"}}>

<p><b>IP:</b> {geo.ip}</p>
<p><b>City:</b> {geo.city}</p>
<p><b>Region:</b> {geo.region}</p>
<p><b>Country:</b> {geo.country}</p>
<p><b>Location:</b> {geo.loc}</p>

</div>

)}

<h3>Search History</h3>

{history.map((item,index)=>(

<div key={index}>

<input
type="checkbox"
checked={selected.includes(item)}
onChange={()=>toggleSelect(item)}
/>

<span
style={{cursor:"pointer",marginLeft:"10px"}}
onClick={()=>fetchGeo(item)}
>
{item}
</span>

</div>

))}

{history.length > 0 && (

<button onClick={deleteSelected}>
Delete Selected
</button>

)}

</div>

)

}