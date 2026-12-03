# CRUD de países — Node.js, Express y MySQL

API REST para crear, consultar, actualizar y eliminar registros de la tabla `paises` en la base de datos `paises_7B`.

## Requisitos

- Node.js y npm
- MySQL en ejecución

## Instalación

Desde esta carpeta del proyecto:

1. Instala las dependencias con `npm install`.
2. Crea la base y la tabla ejecutando el contenido de `sql/schema.sql` en MySQL Workbench o desde el cliente de MySQL.
3. Copia `.env.example` a `.env` y ajusta `DB_USER` y `DB_PASSWORD` para tu instalación.
4. Inicia en desarrollo con `npm run dev`, o con `npm start`.

La API estará disponible en `http://localhost:3000`. Si cambias el puerto en `.env`, usa ese puerto.

## Estructura de la tabla

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `id` | INT UNSIGNED, autoincremental | Identificador único |
| `nombre` | VARCHAR(100) | Nombre del país |
| `capital` | VARCHAR(100) | Capital |
| `continente` | VARCHAR(50) | Continente |
| `poblacion` | INT UNSIGNED | Población como entero no negativo |

## Rutas

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | `/api/paises` | Lista todos los países |
| GET | `/api/paises/:id` | Consulta un país por id |
| POST | `/api/paises` | Crea un país |
| PUT | `/api/paises/:id` | Reemplaza los datos de un país |
| DELETE | `/api/paises/:id` | Elimina un país |

Para `POST` y `PUT`, envía JSON con los cuatro campos. Ejemplo:

```json
{
  "nombre": "Chile",
  "capital": "Santiago",
  "continente": "América",
  "poblacion": 19600000
}
```

Las consultas usan parámetros preparados; los datos de conexión se leen de `.env`, que no debe subirse al control de versiones.
