const WEATHER_ICONS = {
    sun: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
        <path d="M32 6V12M32 52V58M6 32H12M52 32H58M13.6 13.6L17.9 17.9M46.1 46.1L50.4 50.4M50.4 13.6L46.1 17.9M17.9 46.1L13.6 50.4" stroke="#FBBF24" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    moon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M44 40.5C34.5 40.5 27 33 27 23.5C27 18.6 29 14.2 32.2 11C21.5 11.7 13 20.6 13 31.5C13 42.8 22.2 52 33.5 52C42.9 52 50.8 45.7 53.2 37C50.5 39.2 47.4 40.5 44 40.5Z" fill="#FDE68A"/>
    </svg>`,
    cloud: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 46H46C51.5 46 56 41.5 56 36C56 30.8 52 26.5 46.9 26C45.3 18.6 38.8 13 31 13C22.2 13 15 20.2 15 29C15 29.4 15 29.8 15.1 30.2C11.1 31.4 8 35.1 8 39.5C8 43.1 10.9 46 14.5 46H20Z" fill="#CBD5E1"/>
    </svg>`,
    rain: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 38H45C50 38 54 34 54 29C54 24.3 50.4 20.4 45.8 20C44.3 13.7 38.7 9 32 9C24.3 9 18 15.3 18 23C18 23.3 18 23.7 18.1 24C14.6 25 12 28.2 12 32C12 35.3 14.7 38 18 38H19Z" fill="#94A3B8"/>
        <path d="M22 45L19 54M33 45L30 54M44 45L41 54" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`,
    snow: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 37H45C50 37 54 33 54 28C54 23.3 50.4 19.4 45.8 19C44.3 12.7 38.7 8 32 8C24.3 8 18 14.3 18 22C18 22.3 18 22.7 18.1 23C14.6 24 12 27.2 12 31C12 34.3 14.7 37 18 37H19Z" fill="#E2E8F0"/>
        <circle cx="22" cy="48" r="3" fill="#BAE6FD"/><circle cx="33" cy="52" r="3" fill="#BAE6FD"/><circle cx="43" cy="47" r="3" fill="#BAE6FD"/>
    </svg>`,
    storm: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 37H45C50 37 54 33 54 28C54 23.3 50.4 19.4 45.8 19C44.3 12.7 38.7 8 32 8C24.3 8 18 14.3 18 22C18 22.3 18 22.7 18.1 23C14.6 24 12 27.2 12 31C12 34.3 14.7 37 18 37H19Z" fill="#64748B"/>
        <path d="M35 38L27 49H34L30 58L41 45H34L35 38Z" fill="#FACC15"/>
    </svg>`,
};

export function getWeatherMeta(code, isDay) {
    if (code === 0) {
        return { label: 'Ясно', theme: 'sunny', icon: isDay ? WEATHER_ICONS.sun : WEATHER_ICONS.moon };
    }
    if (code <= 3) {
        return { label: 'Облачно', theme: 'cloudy', icon: WEATHER_ICONS.cloud };
    }
    if (code === 45 || code === 48) {
        return { label: 'Туман', theme: 'cloudy', icon: WEATHER_ICONS.cloud };
    }
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        return { label: 'Дождь', theme: 'rain', icon: WEATHER_ICONS.rain };
    }
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
        return { label: 'Снег', theme: 'snow', icon: WEATHER_ICONS.snow };
    }
    if (code >= 95) {
        return { label: 'Гроза', theme: 'storm', icon: WEATHER_ICONS.storm };
    }
    return { label: 'Пасмурно', theme: 'cloudy', icon: WEATHER_ICONS.cloud };
}

export function formatLocalTime(utcOffsetSeconds) {
    const nowUtcMs = Date.now() + new Date().getTimezoneOffset() * 60000;
    const localDate = new Date(nowUtcMs + utcOffsetSeconds * 1000);
    return localDate.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function buildMapEmbedUrl(latitude, longitude) {
    const delta = 0.08;
    const left = (longitude - delta).toFixed(4);
    const bottom = (latitude - delta).toFixed(4);
    const right = (longitude + delta).toFixed(4);
    const top = (latitude + delta).toFixed(4);
    const bbox = `${left}%2C${bottom}%2C${right}%2C${top}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}
