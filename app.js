// Elementos del DOM
const ubicacionEl = document.getElementById('ubicacion');
const temperaturaEl = document.getElementById('temperatura');
const sensacionEl = document.getElementById('sensacion');
const humedadEl = document.getElementById('humedad');
const busquedaEl = document.getElementById('busqueda');
const inputCiudadEl = document.getElementById('input-ciudad');
const btnBuscarEl = document.getElementById('btn-buscar');
const errorEl = document.getElementById('error');

// Variable para guardar el timezone actual
let timezoneActual = null;

// Obtener hora en un timezone específico
function obtenerHoraEnTimezone(timezone) {
    try {
        const ahora = new Date();
        const opciones = { hour: 'numeric', hour12: false, timeZone: timezone };
        const horaStr = ahora.toLocaleString('en-US', opciones);
        return parseInt(horaStr, 10);
    } catch (error) {
        // Si falla, usar hora local
        return new Date().getHours();
    }
}

// Aplicar tema según la hora de la ubicación
function aplicarTema(timezone = null) {
    const hora = timezone ? obtenerHoraEnTimezone(timezone) : new Date().getHours();
    const body = document.body;

    // Remover todos los temas
    body.classList.remove('tema-dia', 'tema-tarde', 'tema-noche');

    // Día: 6:00 - 11:59
    // Tarde: 12:00 - 18:59
    // Noche: 19:00 - 5:59
    if (hora >= 6 && hora < 12) {
        body.classList.add('tema-dia');
    } else if (hora >= 12 && hora < 19) {
        body.classList.add('tema-tarde');
    } else {
        body.classList.add('tema-noche');
    }
}

// Mostrar error
function mostrarError(mensaje) {
    errorEl.textContent = mensaje;
    errorEl.style.display = 'block';
}

// Ocultar error
function ocultarError() {
    errorEl.style.display = 'none';
}

// Mostrar búsqueda manual
function mostrarBusquedaManual() {
    busquedaEl.style.display = 'flex';
    ubicacionEl.textContent = 'Ingresa tu ciudad';
}

// Obtener clima desde Open-Meteo
async function obtenerClima(lat, lon, nombreUbicacion) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature&timezone=auto`;

        const response = await fetch(url);
        if (!response.ok) throw new Error('Error al obtener datos del clima');

        const data = await response.json();
        const current = data.current;

        // Guardar y aplicar el timezone de la ubicación
        timezoneActual = data.timezone;
        aplicarTema(timezoneActual);

        // Actualizar DOM
        ubicacionEl.textContent = nombreUbicacion;
        temperaturaEl.textContent = Math.round(current.temperature_2m);
        sensacionEl.textContent = Math.round(current.apparent_temperature);
        humedadEl.textContent = current.relative_humidity_2m;

        ocultarError();
    } catch (error) {
        console.error('Error:', error);
        mostrarError('No se pudo obtener el clima. Intenta de nuevo.');
    }
}

// Obtener nombre de ubicación usando geocoding inverso
async function obtenerNombreUbicacion(lat, lon) {
    try {
        // Usamos la API de Nominatim para geocoding inverso
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=es`;

        const response = await fetch(url);
        if (!response.ok) return 'Tu ubicación';

        const data = await response.json();
        const ciudad = data.address.city || data.address.town || data.address.village || data.address.municipality;
        const estado = data.address.state;

        if (ciudad && estado) {
            return `${ciudad}, ${estado}`;
        } else if (ciudad) {
            return ciudad;
        } else if (estado) {
            return estado;
        }
        return 'Tu ubicación';
    } catch (error) {
        return 'Tu ubicación';
    }
}

// Buscar ciudad por nombre
async function buscarCiudad(nombre) {
    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nombre)}&count=5&language=es`;

        const response = await fetch(url);
        if (!response.ok) throw new Error('Error en la búsqueda');

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            mostrarError('No se encontró la ciudad. Intenta con otro nombre.');
            return;
        }

        // Buscar la ciudad más relevante (priorizamos por población si existe)
        const resultados = data.results;

        // Ordenar por población (las ciudades grandes primero)
        resultados.sort((a, b) => (b.population || 0) - (a.population || 0));

        const lugar = resultados[0];

        // Construir nombre completo con país
        let nombreCompleto = lugar.name;
        if (lugar.admin1) {
            nombreCompleto += `, ${lugar.admin1}`;
        }
        if (lugar.country) {
            nombreCompleto += ` (${lugar.country})`;
        }

        await obtenerClima(lugar.latitude, lugar.longitude, nombreCompleto);
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error al buscar la ciudad.');
    }
}

// Inicializar con geolocalización
function inicializar() {
    aplicarTema();

    // Actualizar tema cada minuto usando el timezone guardado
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

// Eventos
btnBuscarEl.addEventListener('click', () => {
    const ciudad = inputCiudadEl.value.trim();
    if (ciudad) {
        buscarCiudad(ciudad);
    }
});

inputCiudadEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const ciudad = inputCiudadEl.value.trim();
        if (ciudad) {
            buscarCiudad(ciudad);
        }
    }
});

// Iniciar la app
inicializar();
