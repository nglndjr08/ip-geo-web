import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

/* Fix leaflet marker icons */
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function Home() {

  const [ip, setIp] = useState("");
  const [geo, setGeo] = useState(null);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState([]);

  const mapRef = useRef(null);

  const coords = geo?.loc ? geo.loc.split(",") : null;

  const ipRegex =
    /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/;

  const fetchGeo = async (address = "", saveHistory = true) => {

    try {

      const url = address
        ? `https://ipinfo.io/${address}/geo`
        : `https://ipinfo.io/geo`;

      const res = await axios.get(url);

      setGeo(res.data);

      if (address && saveHistory) {

        setHistory((prev) =>
          prev.some((item) => item.ip === address)
            ? prev
            : [...prev, { id: crypto.randomUUID(), ip: address }]
        );

      }

    } catch {
      alert("Invalid IP address");
    }

  };

  useEffect(() => {
    fetchGeo();
  }, []);

  /* Fix leaflet resize issue */
  useEffect(() => {

    if (mapRef.current) {
      setTimeout(() => {
        mapRef.current.invalidateSize();
      }, 100);
    }

  }, [geo]);

  const searchIP = () => {

    if (!ipRegex.test(ip)) {
      alert("Invalid IP address");
      return;
    }

    fetchGeo(ip, true);

  };

  const clearSearch = () => {

    setIp("");
    fetchGeo("", false);

  };

  const toggleSelect = (id) => {

    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );

  };

  const deleteSelected = () => {

    setHistory((prev) =>
      prev.filter((item) => !selected.includes(item.id))
    );

    setSelected([]);

  };

  return (

    <div style={{ padding: "40px", fontFamily: "Arial" }}>

      <h2>IP Geolocation</h2>

      <input
        value={ip}
        onChange={(e) => setIp(e.target.value)}
        placeholder="Enter IP address"
        style={{ padding: "8px", marginRight: "10px" }}
      />

      <button onClick={searchIP} style={{ marginRight: "10px" }}>
        Search
      </button>

      <button onClick={clearSearch}>
        Clear
      </button>

      {geo && (

        <div style={{ marginTop: "20px" }}>

          <p><b>IP:</b> {geo.ip}</p>
          <p><b>City:</b> {geo.city}</p>
          <p><b>Region:</b> {geo.region}</p>
          <p><b>Country:</b> {geo.country}</p>
          <p><b>Location:</b> {geo.loc}</p>

        </div>

      )}

      {coords && (

        <div style={{ height: "400px", width: "100%", marginTop: "20px" }}>

          <MapContainer
            ref={mapRef}
            center={[parseFloat(coords[0]), parseFloat(coords[1])]}
            zoom={10}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%" }}
          >

            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={[parseFloat(coords[0]), parseFloat(coords[1])]}>
              <Popup>IP Location</Popup>
            </Marker>

          </MapContainer>

        </div>

      )}

      <h3 style={{ marginTop: "30px" }}>Search History</h3>

      {history.length === 0 && <p>No searches yet.</p>}

      {history.map((item) => (

        <div key={item.id} style={{ marginTop: "5px" }}>

          <input
            type="checkbox"
            checked={selected.includes(item.id)}
            onChange={() => toggleSelect(item.id)}
          />

          <span
            style={{ cursor: "pointer", color: "blue", marginLeft: "10px" }}
            onClick={() => fetchGeo(item.ip, false)}
          >
            {item.ip}
          </span>

        </div>

      ))}

      {history.length > 0 && (

        <button
          onClick={deleteSelected}
          style={{ marginTop: "10px" }}
        >
          Delete Selected
        </button>

      )}

    </div>

  );

}