import React, { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

export default function App() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("metric"); // "metric" or "imperial"

  useEffect(() => {
    // Try to fetch by user's geolocation on first load
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // fallback: load default city if user denies
          fetchWeatherByCity("Pune");
        },
        { timeout: 8000 }
      );
    } else {
      fetchWeatherByCity("Pune");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit]);

  async function fetchWeatherByCity(city) {
    if (!city) return;
    setLoading(true);
    setError("");
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&units=${unit}&appid=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setWeather(data);
      } else {
        setError(data.message || "City not found");
        setWeather(null);
      }
    } catch (err) {
      setError("Network error");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }

  async function fetchWeatherByCoords(lat, lon) {
    setLoading(true);
    setError("");
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setWeather(data);
      } else {
        setError(data.message || "Unable to fetch");
        setWeather(null);
      }
    } catch {
      setError("Network error");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    fetchWeatherByCity(query);
  }

  function formatTime(unix, tzOffset = 0) {
    // unix seconds, return HH:MM
    const date = new Date((unix + tzOffset) * 1000);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function getBackgroundGradient() {
    if (!weather) return "linear-gradient(135deg,#74ABE2 0%, #5563DE 100%)";
    const id = weather.weather?.[0]?.id ?? 800;
    // Weather codes grouping
    if (id >= 200 && id < 300)
      return "linear-gradient(135deg,#3a1c71 0%, #d76d77 100%)"; // storm
    if (id >= 300 && id < 600)
      return "linear-gradient(135deg,#2b5876 0%, #4e4376 100%)"; // rain/drizzle
    if (id >= 600 && id < 700)
      return "linear-gradient(135deg,#83a4d4 0%, #b6fbff 100%)"; // snow
    if (id >= 700 && id < 800)
      return "linear-gradient(135deg,#616161 0%, #9bc5c3 100%)"; // atmosphere
    if (id === 800) return "linear-gradient(135deg,#f6d365 0%, #fda085 100%)"; // clear
    if (id > 800) return "linear-gradient(135deg,#bdc3c7 0%, #2c3e50 100%)"; // clouds
    return "linear-gradient(135deg,#74ABE2 0%, #5563DE 100%)";
  }

  return (
    <div
      className="app"
      style={{
        minHeight: "100vh",
        padding: "2rem",
        boxSizing: "border-box",
        background: getBackgroundGradient(),
        transition: "background 0.6s ease",
        color: "var(--text-color)",
        fontFamily: "Inter, system-ui, Arial, sans-serif",
      }}
    >
      <div className="container" style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", marginBottom: "1rem" }}>
          Weather Forecast
        </h1>

        <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8 }}>
          <input
            aria-label="Search city"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city (e.g., London)"
            style={{
              flex: 1,
              padding: "0.6rem 0.8rem",
              borderRadius: 8,
              border: "none",
              boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "0.6rem 1rem",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: "rgba(255,255,255,0.9)",
            }}
          >
            Search
          </button>

          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            title="Units"
            style={{
              marginLeft: 8,
              padding: "0.4rem",
              borderRadius: 8,
              border: "none",
            }}
          >
            <option value="metric">°C</option>
            <option value="imperial">°F</option>
          </select>
        </form>

        <div style={{ marginTop: 16 }}>
          {loading && (
            <div
              className="loader"
              aria-live="polite"
              style={{ textAlign: "center" }}
            >
              <div className="spinner" />
              <div>Loading...</div>
            </div>
          )}

          {error && (
            <div
              style={{
                color: "#fff",
                background: "rgba(0,0,0,0.25)",
                padding: 12,
                borderRadius: 8,
              }}
            >
              {error}
            </div>
          )}

          {weather && !loading && (
            <div
              className="card"
              style={{
                marginTop: 16,
                padding: 18,
                borderRadius: 12,
                background: "rgba(255,255,255,0.12)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
                color: "#fff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <h2 style={{ margin: 0 }}>
                    {weather.name}, {weather.sys?.country}
                  </h2>
                  <div style={{ opacity: 0.9 }}>
                    {weather.weather?.[0]?.description}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <img
                    alt={weather.weather?.[0]?.description}
                    src={`https://openweathermap.org/img/wn/${weather.weather?.[0]?.icon}@2x.png`}
                    width={80}
                    height={80}
                    style={{
                      filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.25))",
                    }}
                  />
                  <div style={{ fontSize: 28, fontWeight: 700 }}>
                    {Math.round(weather.main.temp)}°
                    {unit === "metric" ? "C" : "F"}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,1fr)",
                  gap: 12,
                  marginTop: 12,
                }}
              >
                <div>
                  <strong>Feels like:</strong>{" "}
                  {Math.round(weather.main.feels_like)}°
                </div>
                <div>
                  <strong>Humidity:</strong> {weather.main.humidity}%
                </div>
                <div>
                  <strong>Wind:</strong> {weather.wind.speed}{" "}
                  {unit === "metric" ? "m/s" : "mph"}
                </div>
                <div>
                  <strong>Pressure:</strong> {weather.main.pressure} hPa
                </div>

                <div>
                  <strong>Sunrise:</strong>{" "}
                  {formatTime(weather.sys.sunrise, weather.timezone)}
                </div>
                <div>
                  <strong>Sunset:</strong>{" "}
                  {formatTime(weather.sys.sunset, weather.timezone)}
                </div>
              </div>
            </div>
          )}
        </div>

        <footer
          style={{
            textAlign: "center",
            marginTop: 24,
            opacity: 0.9,
            color: "#fff",
          }}
        ></footer>
      </div>
    </div>
  );
}
