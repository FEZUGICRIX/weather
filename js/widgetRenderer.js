import { buildMapEmbedUrl, formatLocalTime, getWeatherMeta } from './weatherConfig.js';

function createMetricItem(label, value) {
    const item = document.createElement('div');
    item.className = 'widget-card__metric';

    const labelEl = document.createElement('span');
    labelEl.className = 'widget-card__metric-label';
    labelEl.textContent = label;

    const valueEl = document.createElement('span');
    valueEl.className = 'widget-card__metric-value';
    valueEl.textContent = value;

    item.append(labelEl, valueEl);
    return item;
}

function createTextElement(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
}

function createWidgetHeader(widgetData, onRemove) {
    const top = document.createElement('div');
    top.className = 'widget-card__top';

    const info = document.createElement('div');
    const coordsText = `${widgetData.latitude.toFixed(4)}, ${widgetData.longitude.toFixed(4)}`;
    const timeText = `Местное время: ${formatLocalTime(widgetData.utcOffsetSeconds)}`;

    info.append(
        createTextElement('h2', 'widget-card__place', widgetData.placeName),
        createTextElement('div', 'widget-card__coords', coordsText),
        createTextElement('div', 'widget-card__time', timeText)
    );

    const removeBtn = createTextElement('button', 'widget-card__remove', '×');
    removeBtn.type = 'button';
    removeBtn.setAttribute('aria-label', 'Удалить виджет');
    removeBtn.addEventListener('click', () => onRemove(widgetData.id));

    top.append(info, removeBtn);
    return top;
}

function createWidgetMain(current, weatherMeta) {
    const main = document.createElement('div');
    main.className = 'widget-card__main';

    const tempWrap = document.createElement('div');
    tempWrap.className = 'widget-card__temp-wrap';

    const temp = document.createElement('div');
    temp.className = 'widget-card__temp';
    temp.textContent = `${Math.round(current.temperature_2m)}°C`;

    const condition = document.createElement('div');
    condition.className = 'widget-card__condition';
    condition.textContent = `${weatherMeta.label} • ощущается ${Math.round(current.apparent_temperature)}°`;

    const icon = document.createElement('div');
    icon.className = 'widget-card__icon';
    icon.innerHTML = weatherMeta.icon;

    tempWrap.append(temp, condition);
    main.append(tempWrap, icon);
    return main;
}

function createWidgetMap(latitude, longitude) {
    const wrap = document.createElement('div');
    wrap.className = 'widget-card__map-wrap';

    const iframe = document.createElement('iframe');
    iframe.className = 'widget-card__map';
    iframe.loading = 'lazy';
    iframe.title = `Карта для координат ${latitude}, ${longitude}`;
    iframe.src = buildMapEmbedUrl(latitude, longitude);

    wrap.appendChild(iframe);
    return wrap;
}

export function createWidgetElement(widgetData, onRemove) {
    const { current } = widgetData;
    const weatherMeta = getWeatherMeta(current.weather_code, Boolean(current.is_day));

    const card = document.createElement('article');
    card.className = `widget-card widget-card_${weatherMeta.theme}`;
    card.dataset.widgetId = widgetData.id;

    const details = document.createElement('div');
    details.className = 'widget-card__details';
    details.append(
        createMetricItem('Ветер', `${current.wind_speed_10m} м/с`),
        createMetricItem('Влажность', `${current.relative_humidity_2m}%`),
        createMetricItem('Давление', `${Math.round(current.surface_pressure)} гПа`)
    );

    card.append(
        createWidgetHeader(widgetData, onRemove),
        createWidgetMain(current, weatherMeta),
        details,
        createWidgetMap(widgetData.latitude, widgetData.longitude)
    );
    return card;
}
