import React, { useState } from "react";

const NearbyPlaces = () => {
  const [places, setPlaces] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState("tourism=attraction"); // default type

  // Haversine formula
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(2);
  };

  const fetchPlaces = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    setLoading(true);
    setError("");
    setPlaces([]);

    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;

      const query = `
        [out:json];
        (
          node[${type}](around:3000,${latitude},${longitude});
          way[${type}](around:3000,${latitude},${longitude});
          relation[${type}](around:3000,${latitude},${longitude});
        );
        out center;
      `;

      try {
        const res = await fetch(
          `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(
            query
          )}`
        );
        const data = await res.json();

       const formatted = data.elements
  .filter((el) => el.tags?.name) 
  .map((el) => {
    const lat = el.lat || el.center?.lat;
    const lon = el.lon || el.center?.lon;

    return {
      id: el.id,
      name: el.tags.name,
      distance: getDistance(latitude, longitude, lat, lon),
    };
  });

setPlaces(formatted);


        setPlaces(formatted);
      } catch (err) {
        setError("Error fetching data");
      } finally {
        setLoading(false);
      }
    }, (err) => setError(err.message));
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h3>Select Type of Place:</h3>
      <select value={type} onChange={(e) => setType(e.target.value)} style={{ marginBottom: "10px" }}>
        <option value="tourism=attraction">Tourist Attraction</option>
        <option value="amenity=restaurant">Restaurant</option>
        <option value="amenity=cafe">Cafe</option>
        <option value="tourism=hotel">Hotel</option>
      </select>
      <br />
      <button onClick={fetchPlaces} style={{ padding: "10px 20px", marginBottom: "20px" }}>
        Show Nearby Places
      </button>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <ul>
        {places.map((place) => (
          <li key={place.id}>
            {place.name} - {place.distance} km
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NearbyPlaces;
