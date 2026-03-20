# El Clima

Aplicación web para consultar el clima actual de tu ubicación o cualquier ciudad del mundo.

## Características

- **Geolocalización automática**: Detecta tu ubicación al abrir la aplicación
- **Búsqueda por ciudad con autocompletado**: Lista de sugerencias mientras escribes
- **Datos meteorológicos completos**:
  - Temperatura actual
  - Sensación térmica
  - Humedad relativa
  - Velocidad del viento
  - Condición del clima con icono dinámico
- **Temas dinámicos**: La interfaz cambia según la hora del día
  - Día (6:00 - 11:59): Cielo azul con rayos de sol animados
  - Tarde (12:00 - 18:59): Colores cálidos con nubes animadas
  - Noche (19:00 - 5:59): Cielo oscuro con estrellas animadas
- **Diseño responsive**: Funciona en móviles y escritorio
- **UI moderna**: Glassmorphism, animaciones suaves, iconos flotantes

## Tecnologías

- HTML5
- CSS3 (animaciones, gradientes, glassmorphism, CSS Grid)
- JavaScript vanilla (ES6+)
- API Key de LocationIQ

## APIs utilizadas

- **Open-Meteo**: Datos meteorológicos actuales (gratuita, sin API key)
- **LocationIQ**: Geocoding y búsqueda de ciudades (gratuita, 10,000 solicitudes/día)
- **Nominatim (OpenStreetMap)**: Geocoding inverso para nombre de ubicación

## Instalación y uso

1. Abre `index.html` en tu navegador
2. Permite el acceso a tu ubicación cuando el navegador lo solicite
3. Verás el clima de tu ubicación actual
4. Para buscar otra ciudad:
   - Escribe el nombre en el campo de búsqueda
   - Selecciona de las sugerencias o presiona Enter

## Estructura del proyecto

```
El Clima/
├── index.html      # Estructura HTML
├── styles.css      # Estilos, animaciones y temas
├── app.js          # Lógica de la aplicación
└── README.md       # Documentación
```

## Datos mostrados

| Dato | Descripción |
|------|-------------|
| Ciudad | Nombre de la ubicación |
| País | Código del país |
| 🌡️ Sensación | Temperatura percibida en °C |
| 💧 Humedad | Humedad relativa en % |
| 💨 Viento | Velocidad del viento en km/h |

## Códigos de clima

| Código | Icono | Descripción |
|--------|-------|-------------|
| 0 | ☀️ | Despejado |
| 1-2 | ⛅ | Parcialmente nublado |
| 3 | ☁️ | Nublado |
| 45-48 | 🌫️ | Niebla |
| 51-67 | 🌧️ | Lluvia/Llovizna |
| 71-77 | ❄️ | Nieve |
| 80-82 | 🌧️ | Chubascos |
| 95-99 | ⛈️ | Tormenta |

## Compatibilidad

- Chrome, Firefox, Edge, Safari (versiones recientes)
- Requiere: Geolocation API, Fetch API, CSS Grid

## Licencia

Libre para uso personal y educativo.
