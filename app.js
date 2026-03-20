const ubicacionEl = document.getElementById('ubicacion');
const ciudadTextoEl = document.getElementById('ciudad-texto');
const paisTextoEl = document.getElementById('pais-texto');
const temperaturaEl = document.getElementById('temperatura');
const sensacionEl = document.getElementById('sensacion');
const humedadEl = document.getElementById('humedad');
const vientoEl = document.getElementById('viento');
const condicionEl = document.getElementById('condicion');
const iconoClimaEl = document.getElementById('icono-clima');
const inputCiudadEl = document.getElementById('input-ciudad');
const btnBuscarEl = document.getElementById('btn-buscar');
const errorEl = document.getElementById('error');
const loadingEl = document.getElementById('loading');
const datosClimaEl = document.getElementById('datos-clima');
const resultadosEl = document.getElementById('resultados-busqueda');

let timezoneActual = null;
let debounceTimer = null;

const ICONOS_CLIMA = {
    clear: '☀️',
    partly_cloudy: '⛅',
    cloudy: '☁️',
    overcast: '☁️',
    fog: '🌫️',
    drizzle: '🌧️',
    rain: '🌧️',
    showers: '🌧️',
    snow: '❄️',
    thunderstorm: '⛈️',
    unknown: '🌤️'
};

function obtenerIcono(codigo) {
    if (codigo >= 0 && codigo <= 3) return codigo === 0 ? ICONOS_CLIMA.clear : ICONOS_CLIMA.partly_cloudy;
    if (codigo >= 45 && codigo <= 48) return ICONOS_CLIMA.fog;
    if (codigo >= 51 && codigo <= 67) return codigo >= 61 && codigo <= 65 ? ICONOS_CLIMA.rain : ICONOS_CLIMA.drizzle;
    if (codigo >= 71 && codigo <= 77) return ICONOS_CLIMA.snow;
    if (codigo >= 80 && codigo <= 82) return ICONOS_CLIMA.showers;
    if (codigo >= 95 && codigo <= 99) return ICONOS_CLIMA.thunderstorm;
    return ICONOS_CLIMA.unknown;
}

function obtenerCondicion(codigo) {
    const condiciones = {
        0: 'Despejado',
        1: 'Mayormente despejado',
        2: 'Parcialmente nublado',
        3: 'Nublado',
        45: 'Niebla',
        48: 'Niebla escarchada',
        51: 'Llovizna leve',
        53: 'Llovizna moderada',
        55: 'Llovizna densa',
        56: 'Llovizna congelante leve',
        57: 'Llovizna congelante densa',
        61: 'Lluvia leve',
        63: 'Lluvia moderada',
        65: 'Lluvia fuerte',
        66: 'Lluvia congelante leve',
        67: 'Lluvia congelante fuerte',
        71: 'Nevada leve',
        73: 'Nevada moderada',
        75: 'Nevada fuerte',
        77: 'Granos de nieve',
        80: 'Chubascos leves',
        81: 'Chubascos moderados',
        82: 'Chubascos violentos',
        85: 'Chubascos de nieve',
        86: 'Fuertes chubascos de nieve',
        95: 'Tormenta',
        96: 'Tormenta con granizo leve',
        99: 'Tormenta con granizo fuerte'
    };
    return condiciones[codigo] || 'Desconocido';
}

function obtenerHoraEnTimezone(timezone) {
    try {
        const ahora = new Date();
        const opciones = { hour: 'numeric', hour12: false, timeZone: timezone };
        const horaStr = ahora.toLocaleString('en-US', opciones);
        return parseInt(horaStr, 10);
    } catch {
        return new Date().getHours();
    }
}

function aplicarTema(timezone = null) {
    const hora = timezone ? obtenerHoraEnTimezone(timezone) : new Date().getHours();
    const body = document.body;

    body.classList.remove('tema-dia', 'tema-tarde', 'tema-noche');

    if (hora >= 6 && hora < 12) {
        body.classList.add('tema-dia');
    } else if (hora >= 12 && hora < 19) {
        body.classList.add('tema-tarde');
    } else {
        body.classList.add('tema-noche');
    }
}

function mostrarLoading() {
    loadingEl.classList.add('mostrar');
    datosClimaEl.style.opacity = '0.5';
}

function ocultarLoading() {
    loadingEl.classList.remove('mostrar');
    datosClimaEl.style.opacity = '1';
}

function mostrarError(mensaje) {
    errorEl.textContent = mensaje;
    errorEl.classList.add('mostrar');
}

function ocultarError() {
    errorEl.classList.remove('mostrar');
}

function mostrarBusquedaManual() {
    ciudadTextoEl.textContent = 'Busca tu ciudad';
    paisTextoEl.textContent = 'Escribe en el campo de búsqueda';
}

function mostrarResultados(resultados) {
    if (!resultados || resultados.length === 0) {
        resultadosEl.classList.remove('mostrar');
        return;
    }

    resultadosEl.innerHTML = resultados.map(lugar => `
        <div class="resultado-item" data-lat="${lugar.lat}" data-lon="${lugar.lon}" data-name="${lugar.display_name}">
            <span class="resultado-icono">📍</span>
            <div class="resultado-info">
                <div class="resultado-nombre">${lugar.display_name.split(',')[0]}</div>
                <div class="resultado-detalle">${lugar.display_name.split(',').slice(1, 3).join(',')}</div>
            </div>
        </div>
    `).join('');

    resultadosEl.classList.add('mostrar');

    document.querySelectorAll('.resultado-item').forEach(item => {
        item.addEventListener('click', () => {
            const lat = item.dataset.lat;
            const lon = item.dataset.lon;
            const name = item.dataset.name;
            resultadosEl.classList.remove('mostrar');
            inputCiudadEl.value = '';
            buscarClimaPorCoords(lat, lon, name);
        });
    });
}

async function obtenerClima(lat, lon, nombreUbicacion) {
    try {
        mostrarLoading();
        
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto&wind_speed_unit=kmh`;

        const response = await fetch(url);
        if (!response.ok) throw new Error('Error al obtener datos del clima');

        const data = await response.json();
        const current = data.current;

        timezoneActual = data.timezone;
        aplicarTema(timezoneActual);

        const partes = nombreUbicacion.split(',');
        ciudadTextoEl.textContent = partes[0].trim();
        paisTextoEl.textContent = partes.slice(1).join(',').trim();

        temperaturaEl.textContent = Math.round(current.temperature_2m);
        sensacionEl.textContent = Math.round(current.apparent_temperature);
        humedadEl.textContent = current.relative_humidity_2m;
        vientoEl.textContent = Math.round(current.wind_speed_10m);
        
        const codigoClima = current.weather_code;
        iconoClimaEl.textContent = obtenerIcono(codigoClima);
        condicionEl.textContent = obtenerCondicion(codigoClima);

        ocultarLoading();
        ocultarError();
    } catch (error) {
        console.error('Error:', error);
        ocultarLoading();
        mostrarError('No se pudo obtener el clima. Intenta de nuevo.');
    }
}

async function obtenerNombreUbicacion(lat, lon) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=es`,
            { headers: { 'User-Agent': 'ElClimaApp/1.0' } }
        );
        if (!response.ok) return 'Ubicación desconocida';

        const data = await response.json();
        const ciudad = data.address.city || data.address.town || data.address.village || data.address.municipality;
        const estado = data.address.state;
        const pais = data.address.country_code?.toUpperCase();

        if (ciudad && estado) return `${ciudad}, ${estado}, ${pais}`;
        if (ciudad) return `${ciudad}, ${pais}`;
        return data.display_name?.split(',').slice(0, 3).join(', ') || 'Ubicación desconocida';
    } catch {
        return 'Ubicación desconocida';
    }
}

async function buscarCiudadLocationIQ(nombre) {
    try {
        const response = await fetch(
            `https://us1.locationiq.com/v1/search.php?key=pk.abe60f007e9ba0d0aa8745243593e550&q=${encodeURIComponent(nombre)}&format=json&limit=5&addressdetails=1`,
            { headers: { 'User-Agent': 'ElClimaApp/1.0' } }
        );

        if (!response.ok) throw new Error('Error en la búsqueda');

        const data = await response.json();

        if (!data || data.length === 0) {
            mostrarError('No se encontró la ciudad. Intenta con otro nombre.');
            return;
        }

        const lugar = data[0];
        const nombreCompleto = lugar.display_name;
        
        buscarClimaPorCoords(lugar.lat, lugar.lon, nombreCompleto);
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error al buscar la ciudad.');
    }
}

async function buscarClimaPorCoords(lat, lon, nombre) {
    await obtenerClima(lat, lon, nombre);
}

function buscarCiudad() {
    const ciudad = inputCiudadEl.value.trim();
    if (ciudad) {
        ocultarError();
        buscarCiudadLocationIQ(ciudad);
    }
}

async function autocompletarCiudad(nombre) {
    if (nombre.length < 2) {
        resultadosEl.classList.remove('mostrar');
        return;
    }

    try {
        const response = await fetch(
            `https://us1.locationiq.com/v1/search.php?key=pk.abe60f007e9ba0d0aa8745243593e550&q=${encodeURIComponent(nombre)}&format=json&limit=5&addressdetails=1`,
            { headers: { 'User-Agent': 'ElClimaApp/1.0' } }
        );

        if (!response.ok) return;

        const data = await response.json();
        mostrarResultados(data);
    } catch (error) {
        console.error('Error autocompletar:', error);
    }
}

function inicializar() {
    aplicarTema();

    setInterval(() => {
        aplicarTema(timezoneActual);
    }, 60000);

    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                const nombreUbicacion = await obtenerNombreUbicacion(latitude, longitude);
                await obtenerClima(latitude, longitude, nombreUbicacion);
            },
            (error) => {
                console.log('Geolocalización denegada:', error.message);
                mostrarBusquedaManual();
            }
        );
    } else {
        mostrarBusquedaManual();
    }
}

btnBuscarEl.addEventListener('click', buscarCiudad);

inputCiudadEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        resultadosEl.classList.remove('mostrar');
        buscarCiudad();
    }
});

inputCiudadEl.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        autocompletarCiudad(e.target.value);
    }, 300);
});

inputCiudadEl.addEventListener('focus', () => {
    if (inputCiudadEl.value.length >= 2) {
        autocompletarCiudad(inputCiudadEl.value);
    }
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.busqueda-container')) {
        resultadosEl.classList.remove('mostrar');
    }
});

inicializar();
