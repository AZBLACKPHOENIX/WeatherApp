import React, { useEffect, useState } from 'react'
import styles from './weather.module.css'

type suggestions = {
    name: string;
    state?: string;
    country: string;
    lat: number;
    Ion: number;
    displayName: string;
}

type HistoryItem = {
    displayName: string;
    lat?: number;
    ion?: number;
}

const WeatherAppUI: React.FC = () => {

    let currentdate = new Date()
    let dtcurrentdate = currentdate.toDateString()
    let currenthour = currentdate.getHours()
    let greetings = ""
    const API = "c4508afb9d48ed332fc7c3b7328efdce"
    let cityname = ""

    const [city, setCity] = useState('')
    const [weather, setWeather] = useState<any>(null)
    const [forecast, setForecats] = useState([])
    const [history, sethistory] = useState<string[]>([])
    const [suggestions, setsuggestions] = useState<suggestions[]>([])
    const [hourlyForecast, setHourlyForecast] = useState<any[]>([]);
    const [dailyForecast, setDailyForecast] = useState<any[]>([]);

    useEffect(() => {
        sethistory(JSON.parse(localStorage.getItem("seachHistory") || "[]"))
    }, [])

    const savedHistory = (cityName: string) => {
        if (!history.includes(cityName)) {
            const updated = [...history, cityName]
            sethistory(updated);
            localStorage.setItem("searchHistory", JSON.stringify(updated))
        }
    };

    const fetchweather = async (cityName: string) => {
        try {
            const res = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API}&units=metric`
            );
            if (!res.ok) throw new Error("City not found");

            const data = await res.json();
            setWeather(data);


            const forecastRes = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?lat=${data.coord.lat}&lon=${data.coord.lon}&appid=${API}&units=metric`
            );
            const forecastData = await forecastRes.json();

            const dailyData = forecastData.list.filter((item: any) =>
                item.dt_txt.includes("12:00:00")
            );
            setDailyForecast(dailyData);


            const hourlyData = forecastData.list.slice(0, 8);
            setHourlyForecast(hourlyData);

            localStorage.setItem("lastCity", cityName);
            localStorage.setItem("lastWeatherData", JSON.stringify(data));

            setsuggestions([]);
            savedHistory(cityName);

        } catch (err: any) {
            console.warn("Fetch failed, loading cached weather data…", err?.message || err);
            const cached = localStorage.getItem("lastWeatherData");
            if (cached) {
                setWeather(JSON.parse(cached));
            } else {
                alert("No internet and no cached data available.");
            }
        }
    };


    const getWeatherClass = (weather: any) => {
        if (!weather) return "";
        const main = weather.weather[0].main.toLowerCase();
        if (main.includes("cloud")) return styles.cloudy;
        if (main.includes("rain")) return styles.rainy;
        if (main.includes("clear")) return styles.sunny;
        if (main.includes("snow")) return styles.snowy;
        return styles.default;
    };

    const getWeatherimage = (weather: any) => {
        if (!weather) return "";
        const main = weather.weather[0].main.toLowerCase()
        if (main.includes("cloud")) return styles.imagecloud;
        if (main.includes("rain")) return styles.imagerain;
        if (main.includes("clear")) return styles.imagesunny;
        if (main.includes("snow")) return styles.imagesnow;
        return styles.default
    }


    const fetchSuggestions = async (query: string) => {
        if (!query) {
            setsuggestions([])
            return
        }
        try {
            const res = await fetch(
                `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API}`
            )
            const data = await res.json()
            setsuggestions(data)

            localStorage.setItem("lastGeoSuggestions", JSON.stringify(data));
        } catch (err) {
            console.log(err)
        }
    }

    useEffect(() => {
        const savedCity = localStorage.getItem("lastCity");
        const cachedWeather = localStorage.getItem("lastWeatherData");

        if (cachedWeather) {
            setWeather(JSON.parse(cachedWeather));
        }
        if (savedCity) {
            setCity(savedCity);
            fetchweather(savedCity);
        }
    }, []);


    useEffect(() => {
        const delay = setTimeout(() => {
            fetchSuggestions(city)
        }, 500)
        return () => clearTimeout(delay)
    }, [city])

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            fetchweather(city)
        }
    }

    const selectSuggestion = (name: string) => {
        setCity(name)
        fetchweather(name)
    }

    if (currenthour >= 0 && currenthour < 6) {
        greetings = "Midnight tour"
    } else if (currenthour >= 6 && currenthour < 12) {
        greetings = "Good Morning"
    } else if (currenthour >= 12 && currenthour < 17) {
        greetings = "Good Afternoon"
    } else if (currenthour >= 17 && currenthour < 20) {
        greetings = "Good Evening"
    } else {
        greetings = "Lovely Night"
    }


    return (
        <div className={`${styles.weather} ${getWeatherClass(weather)}`}>
            <div className={styles.main}>
                <div className={styles.topdata}>
                    <div className={styles.search}>
                        <input
                            type='text'
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder="Type city name..."
                        />
                        {suggestions.length > 0 && (
                            <ul className={styles.suggestions}>
                                {suggestions.map((s, index) => (
                                    <li key={index} onClick={() => selectSuggestion(s.name)}>
                                        {s.name}{s.state ? `, ${s.state}` : ""}, {s.country}
                                    </li>
                                ))}
                            </ul>
                        )}

                    </div>
                    <h2>{dtcurrentdate}</h2>
                </div>
                {weather && (
                    <div className={styles.weatherinfo}>
                        <div className={styles.weatherinfodata}>
                            <p className={styles.deg}>{Math.round(weather.main.temp)}°</p>
                            <span className={styles.degC}>C</span> <br />
                        </div>
                        <div className={styles.des}>
                            <p className={styles.category}>{weather.weather[0].description}</p>
                        </div>
                    </div>
                )}

                <div className={styles.days}>
                    {dailyForecast.map((day: any, index) => (
                        <div className={`${styles.daycard} ${getWeatherClass(day)}`} key={index}>
                            <p>
                                <strong>
                                    {new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' })}
                                </strong>
                            </p>
                            <p>{Math.round(day.main.temp)}°C</p>
                            <p>{day.weather[0].main}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`${styles.aside}`}>
                <div className={styles.topright}>
                    <h2>{greetings}</h2>
                    <p>Weather Results For <b>{weather ? weather.name : city}</b></p>
                    <div className={`${styles.weatherimage} ${getWeatherimage(weather)}`}></div>
                    {weather && (<div className={styles.weatherstats}>
                        <p>Wind : <strong>{weather.wind.speed}m/s</strong></p>
                        <p>Pressure : <strong>{weather.main.pressure} hPa</strong></p>

                    </div>)}


                    <div className={styles.hours}>

                        <div className={styles.hourlyList}>
                            {hourlyForecast.map((hour, index) => (
                                <div className={`${styles.hourCard} ${getWeatherClass(weather)}`} key={index}>
                                    <p>{new Date(hour.dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                    <p>{Math.round(hour.main.temp)}°C</p>
                                    <p>{hour.weather[0].main}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className={styles.toprightdata}>

                </div>
            </div>
        </div>
    )
}

export default WeatherAppUI;