const WEATHER_API_BASE = 'https://api.open-meteo.com/v1/forecast';
const GEOCODE_API_BASE = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

export async function fetchWeatherByCoords(latitude, longitude) {
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m',
        wind_speed_unit: 'ms',
        timezone: 'auto',
    });

    const response = await fetch(`${WEATHER_API_BASE}?${params.toString()}`);
    if (!response.ok) {
        throw new Error('Не удалось получить данные о погоде');
    }
    return response.json();
}

export async function fetchPlaceName(latitude, longitude) {
    try {
        const url = `${GEOCODE_API_BASE}?latitude=${latitude}&longitude=${longitude}&localityLanguage=ru`;
        const response = await fetch(url);
        if (!response.ok) {
            return '';
        }
        const data = await response.json();
        const parts = [data.city || data.locality, data.countryName].filter(Boolean);
        return parts.join(', ');
    } catch {
        return '';
    }
}

export async function loadLocationWeather(latitude, longitude) {
    const [weatherData, placeName] = await Promise.all([
        fetchWeatherByCoords(latitude, longitude),
        fetchPlaceName(latitude, longitude),
    ]);

    return {
        id: `${latitude.toFixed(4)}_${longitude.toFixed(4)}_${Date.now()}`,
        latitude,
        longitude,
        placeName: placeName || 'Выбранная точка',
        utcOffsetSeconds: weatherData.utc_offset_seconds ?? 0,
        current: weatherData.current,
    };
}
