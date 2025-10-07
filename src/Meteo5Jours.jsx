import React, { useEffect, useState } from "react";

function Meteo5Jours() {
  const [forecast, setForecast] = useState([]);
  const [ville, setVille] = useState("");
  const [cityName, setCityName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_KEY = "0adfa1f9c360a2418f6795b0baa4b4a2"; // remplace par ta clé OpenWeatherMap

  // Récupération météo
  const fetchMeteo = async (params) => {
    setLoading(true);
    setError(null);
    try {
      const query =
        params.lat && params.lon
          ? `lat=${params.lat}&lon=${params.lon}`
          : `q=${params.ville}`;
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?${query}&appid=${API_KEY}&units=metric&lang=fr`
      );
      const data = await response.json();
      if (data.cod !== "200") {
        setError(data.message);
        setForecast([]);
        setCityName("");
      } else {
        setForecast(data.list);
        setCityName(data.city.name);
      }
    } catch (err) {
      setError("Erreur lors de la récupération de la météo");
    }
    setLoading(false);
  };

  // Géolocalisation au chargement
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchMeteo({ lat: position.coords.latitude, lon: position.coords.longitude });
        },
        () => setLoading(false)
      );
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (ville.trim() !== "") fetchMeteo({ ville: ville.trim() });
  };

  // Grouper par jour
  const groupByDay = (list) => {
    const days = {};
    list.forEach((item) => {
      const day = item.dt_txt.split(" ")[0];
      if (!days[day]) days[day] = [];
      days[day].push(item);
    });
    return days;
  };

  const groupedForecast = groupByDay(forecast);

  const tempColor = (temp) => {
    if (temp <= 10) return "text-blue-200";
    if (temp > 10 && temp <= 25) return "text-green-200";
    return "text-red-300";
  };

  return (
    <div className="w-full max-w-6xl">
      {/* Titre */}
      <h1 className="text-3xl font-bold text-center mb-6 text-blue-300">
        🌍 Prévisions météo {cityName && `- ${cityName}`}
      </h1>

      {/* Formulaire recherche */}
      <form onSubmit={handleSearch} className="flex justify-center mb-6 gap-2">
        <input
          type="text"
          placeholder="Entrez une ville..."
          value={ville}
          onChange={(e) => setVille(e.target.value)}
          className="px-4 py-2 rounded-lg w-64 bg-blue-800 border border-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white shadow-md"
        >
          Rechercher
        </button>
      </form>

      {loading && <p className="text-center text-blue-200">Chargement...</p>}
      {error && <p className="text-center text-red-300">{error}</p>}

      {!loading && !error && forecast.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.keys(groupedForecast).map((day) => (
            <div
              key={day}
              className="bg-blue-800 p-4 rounded-xl shadow hover:shadow-2xl transition"
            >
              <h3 className="text-xl font-semibold mb-4 border-b border-blue-700 pb-2">
                {new Date(day).toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </h3>
              <div className="flex flex-col gap-2">
                {groupedForecast[day].map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center border-b border-blue-700 pb-1 last:border-b-0"
                  >
                    <span>{item.dt_txt.split(" ")[1].slice(0, 5)}</span>
                    <div className="flex items-center gap-2">
                      <img
                        src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                        alt={item.weather[0].description}
                        className="w-8 h-8"
                      />
                      <span className={`font-bold ${tempColor(item.main.temp)}`}>
                        {Math.round(item.main.temp)}°C
                      </span>
                    </div>
                    <span className="capitalize">{item.weather[0].description}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Meteo5Jours;
