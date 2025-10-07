import React, { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Loader2 } from "lucide-react";

const NearbyPlaces = () => {
  const [places, setPlaces] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState("tourism=attraction");

  // Haversine formula for distance calculation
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

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        const query = `
          [out:json];
          (
            node[${type}](around:7000,${latitude},${longitude});
            way[${type}](around:7000,${latitude},${longitude});
            relation[${type}](around:7000,${latitude},${longitude});
          );
          out center;
        `;

        try {
          const res = await fetch(
            `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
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
        } catch (err) {
          setError("Error fetching data");
        } finally {
          setLoading(false);
        }
      },
      (err) => setError(err.message)
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-b from-blue-50 to-white px-4 py-8 font-sans">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6"
      >
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-4">
          🌍 Nearby Places Finder
        </h2>

        <div className="mb-4">
          <label className="block text-gray-600 mb-2 font-medium">
            Select Type of Place
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="tourism=attraction">Tourist Attraction</option>
            <option value="amenity=restaurant">Restaurant</option>
            <option value="amenity=cafe">Cafe</option>
            <option value="tourism=hotel">Hotel</option>
          </select>
        </div>

        <button
          onClick={fetchPlaces}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200"
        >
          Show Nearby Places
        </button>

        {loading && (
          <div className="flex justify-center mt-4 text-blue-600">
             Loading...
          </div>
        )}

        {error && (
          <p className="mt-4 text-center text-red-500 font-medium">{error}</p>
        )}

        <div className="mt-6 space-y-3 max-h-80 overflow-y-auto">
          {places.map((place) => (
            <motion.div
              key={place.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 bg-gray-50 hover:bg-blue-50 rounded-xl shadow-sm transition-all"
            >
              <div className="flex items-center gap-2">
                <MapPin className="text-blue-500" />
                <span className="font-medium text-gray-700">{place.name}</span>
              </div>
              <span className="text-sm text-gray-500">{place.distance} km</span>
            </motion.div>
          ))}

          {!loading && places.length === 0 && !error && (
            <p className="text-center text-gray-500 mt-6">
              No places found yet. Try searching!
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default NearbyPlaces;
