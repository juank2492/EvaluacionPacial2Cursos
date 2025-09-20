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


# Base de datos
<img width="963" height="461" alt="image" src="https://github.com/user-attachments/assets/d8096144-d85e-46c7-9f80-a0dd740136be" />


# Postman
<img width="886" height="364" alt="image" src="https://github.com/user-attachments/assets/a7767071-c726-4ca4-a5b4-6463668b3673" />
<img width="886" height="329" alt="image" src="https://github.com/user-attachments/assets/20f814af-06c4-422d-b7f3-b05e1923ef0d" />
<img width="886" height="367" alt="image" src="https://github.com/user-attachments/assets/a953af89-9b4c-4ef8-adb1-5ba5fae49c92" />
<img width="886" height="314" alt="image" src="https://github.com/user-attachments/assets/67a06bc2-d1c5-4af6-8c89-0866e93605fb" />
<img width="886" height="335" alt="image" src="https://github.com/user-attachments/assets/3c329898-1f40-4690-9dfb-728113833636" />
<img width="886" height="313" alt="image" src="https://github.com/user-attachments/assets/ce9a58ec-1f13-47b7-8bba-98bec0c42989" />
<img width="886" height="281" alt="image" src="https://github.com/user-attachments/assets/d908abf7-4736-4505-9e57-16329d157a23" />

# Frontend
<img width="886" height="411" alt="image" src="https://github.com/user-attachments/assets/78e374f7-faf9-4530-810b-7a558e056155" />
<img width="886" height="408" alt="image" src="https://github.com/user-attachments/assets/48b29ebd-9ee5-476e-8899-1f89ecea10e9" />
<img width="886" height="410" alt="image" src="https://github.com/user-attachments/assets/39628e1e-620c-4bad-b5e2-062dbbeced68" />
<img width="886" height="408" alt="image" src="https://github.com/user-attachments/assets/38fec212-13b9-4123-97a8-c49ddca16e0d" />
<img width="886" height="409" alt="image" src="https://github.com/user-attachments/assets/49f0c0dd-462f-47b7-9423-5c0fefd9acfe" />
<img width="886" height="409" alt="image" src="https://github.com/user-attachments/assets/02f05423-ba76-4f51-855d-1bc08b239295" />
<img width="886" height="412" alt="image" src="https://github.com/user-attachments/assets/2ad27a19-d3ff-4fa4-b6ef-4ce2345765dd" />

