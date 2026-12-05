export function parseCoordinate(rawValue) {
    const normalized = String(rawValue).trim().replace(',', '.');
    if (!normalized) {
        return NaN;
    }
    return Number(normalized);
}

export function validateCoordinate(rawValue, min, max, label) {
    const trimmed = String(rawValue).trim();
    if (!trimmed) {
        return { valid: false, value: NaN, error: `Введите значение (${label})` };
    }

    const numericValue = parseCoordinate(trimmed);
    if (!Number.isFinite(numericValue)) {
        return { valid: false, value: NaN, error: `${label}: введите корректное число` };
    }

    if (numericValue < min || numericValue > max) {
        return { valid: false, value: NaN, error: `${label} должна быть от ${min} до ${max}` };
    }

    return { valid: true, value: numericValue, error: '' };
}

export function validateCoordinates(rawLat, rawLon) {
    const latResult = validateCoordinate(rawLat, -90, 90, 'Широта');
    const lonResult = validateCoordinate(rawLon, -180, 180, 'Долгота');

    return {
        isValid: latResult.valid && lonResult.valid,
        latitude: latResult.value,
        longitude: lonResult.value,
        latError: latResult.error,
        lonError: lonResult.error,
    };
}
