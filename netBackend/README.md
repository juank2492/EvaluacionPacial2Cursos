# API EvaluacionCursos

## Requisitos
- .NET 9 SDK
- SQL Server (local o remoto)

## Instalación y ejecución
1. Clona el repositorio y abre la carpeta `netBackend` en VS Code.
2. Configura la cadena de conexión en `appsettings.json` si usas otro servidor o base de datos.
3. Ejecuta las migraciones para crear la base de datos:
   ```pwsh
   dotnet ef migrations add InitialCreate
   dotnet ef database update
   ```
4. Ejecuta la API:
   ```pwsh
   dotnet run --project netBackend/netBackend.csproj
   ```

## Usuario administrador semilla
- Email: `admin@admin.com`
- Password: `Admin123*`
- Rol: `Admin`

## Endpoints principales

### Login (JWT)
`POST /api/Auth/login`
**Body:**
```json
{
  "email": "admin@admin.com",
  "password": "Admin123*"
}
```
**Respuesta:**
```json
{
  "token": "<JWT>"
}
```

### Personas
- `GET /api/Personas` (Listar)
- `GET /api/Personas/{id}` (Obtener por ID)
- `POST /api/Personas` (Crear)
  **Body:**
  ```json
  {
    "nombre": "Juan",
    "apellido": "Perez",
    "email": "juan@mail.com"
  }
  ```
- `PUT /api/Personas/{id}` (Actualizar)
  **Body:** igual que POST
- `DELETE /api/Personas/{id}` (Eliminar)

### Usuarios
- `GET /api/Usuarios` (Listar)
- `GET /api/Usuarios/{id}` (Obtener por ID)
- `POST /api/Usuarios` (Crear)
  **Body:**
  ```json
  {
    "personaId": 1,
    "passwordHash": "<hash generado>",
    "rol": "Admin",
    "isActivo": true
  }
  ```
- `PUT /api/Usuarios/{id}` (Actualizar)
  **Body:** igual que POST
- `DELETE /api/Usuarios/{id}` (Eliminar)

### Estudiantes
- `GET /api/Estudiantes`
- `GET /api/Estudiantes/{id}`
- `POST /api/Estudiantes`
  **Body:**
  ```json
  {
    "personaId": 1,
    "fechaNacimiento": "2000-01-01"
  }
  ```
- `PUT /api/Estudiantes/{id}`
  **Body:** igual que POST
- `DELETE /api/Estudiantes/{id}`

### Cursos
- `GET /api/Cursos`
- `GET /api/Cursos/{id}`
- `POST /api/Cursos`
  **Body:**
  ```json
  {
    "nombre": "Matemáticas",
    "descripcion": "Curso básico de matemáticas",
    "fechaInicio": "2025-09-21",
    "fechaFin": "2025-12-21"
  }
  ```
- `PUT /api/Cursos/{id}`
  **Body:** igual que POST
- `DELETE /api/Cursos/{id}`

### Inscripciones
- `GET /api/Inscripciones`
- `GET /api/Inscripciones/{id}`
- `POST /api/Inscripciones`
  **Body:**
  ```json
  {
    "cursoId": 1,
    "estudianteId": 1,
    "fechaInscripcion": "2025-09-21",
    "estado": "Activo"
  }
  ```
- `PUT /api/Inscripciones/{id}`
  **Body:** igual que POST
- `DELETE /api/Inscripciones/{id}`

## Autenticación en Postman
1. Realiza el login y copia el token JWT.
2. En cada petición protegida, agrega en Headers:
   - `Authorization: Bearer <JWT>`

## Notas
- Todos los endpoints aceptan y devuelven JSON.
- Puedes consumir la API desde Angular, Postman o cualquier cliente HTTP.
- Recuerda ejecutar las migraciones antes de usar la API.
