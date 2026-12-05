import { validateCoordinates } from './validators.js';
import { loadLocationWeather } from './weatherApi.js';
import { createWidgetElement } from './widgetRenderer.js';

const STORAGE_KEY = 'weather_app_coords_v1';
const state = { widgets: [] };

const elements = {
    form: document.getElementById('weather-form'),
    latInput: document.getElementById('latitude-input'),
    lonInput: document.getElementById('longitude-input'),
    latError: document.getElementById('latitude-error'),
    lonError: document.getElementById('longitude-error'),
    submitBtn: document.getElementById('submit-btn'),
    status: document.getElementById('form-status'),
    grid: document.getElementById('widgets-grid'),
    empty: document.getElementById('widgets-empty'),
    clearBtn: document.getElementById('clear-all-btn'),
};

function setValidationErrors(latError, lonError) {
    elements.latError.textContent = latError;
    elements.lonError.textContent = lonError;
    elements.latInput.classList.toggle('weather-form__input_invalid', Boolean(latError));
    elements.lonInput.classList.toggle('weather-form__input_invalid', Boolean(lonError));
}

function setFormStatus(message, isError = false) {
    elements.status.textContent = message;
    elements.status.classList.toggle('weather-form__status_error', isError);
}

function setLoadingState(isLoading) {
    elements.submitBtn.disabled = isLoading;
    elements.submitBtn.textContent = isLoading ? 'Загрузка...' : 'Показать погоду';
}

function syncEmptyState() {
    const hasWidgets = state.widgets.length > 0;
    elements.empty.hidden = hasWidgets;
    elements.clearBtn.hidden = !hasWidgets;
}

function saveCoordsToStorage() {
    const saved = state.widgets.map(({ latitude, longitude }) => ({ latitude, longitude }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

function removeWidget(widgetId) {
    state.widgets = state.widgets.filter((item) => item.id !== widgetId);
    const card = elements.grid.querySelector(`[data-widget-id="${widgetId}"]`);
    if (card) {
        card.remove();
    }
    saveCoordsToStorage();
    syncEmptyState();
}

function addWidget(widgetData) {
    state.widgets.unshift(widgetData);
    const card = createWidgetElement(widgetData, removeWidget);
    elements.grid.prepend(card);
    saveCoordsToStorage();
    syncEmptyState();
}

function clearAllWidgets() {
    state.widgets = [];
    elements.grid.innerHTML = '';
    saveCoordsToStorage();
    syncEmptyState();
}

async function handleFormSubmit(event) {
    event.preventDefault();
    const validation = validateCoordinates(elements.latInput.value, elements.lonInput.value);
    setValidationErrors(validation.latError, validation.lonError);

    if (!validation.isValid) {
        setFormStatus('Проверьте корректность координат', true);
        return;
    }

    await fetchAndAppendWidget(validation.latitude, validation.longitude);
}

async function fetchAndAppendWidget(latitude, longitude) {
    setLoadingState(true);
    setFormStatus('Загружаем погоду...');

    try {
        const widgetData = await loadLocationWeather(latitude, longitude);
        addWidget(widgetData);
        setFormStatus('');
    } catch (error) {
        setFormStatus(error.message || 'Ошибка при загрузке данных', true);
    } finally {
        setLoadingState(false);
    }
}

function handlePresetClick(event) {
    const chip = event.target.closest('.presets__chip');
    if (!chip) {
        return;
    }
    elements.latInput.value = chip.dataset.lat || '';
    elements.lonInput.value = chip.dataset.lon || '';
    setValidationErrors('', '');
    setFormStatus('');
}

async function restoreWidgets() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const coordsList = raw ? JSON.parse(raw) : [];
        for (const item of coordsList.reverse()) {
            const widgetData = await loadLocationWeather(item.latitude, item.longitude);
            addWidget(widgetData);
        }
    } catch {
        setFormStatus('Не удалось восстановить сохранённые виджеты', true);
    }
}

function initApp() {
    elements.form.addEventListener('submit', handleFormSubmit);
    elements.clearBtn.addEventListener('click', clearAllWidgets);
    document.querySelector('.presets')?.addEventListener('click', handlePresetClick);
    syncEmptyState();
    restoreWidgets();
}

initApp();
