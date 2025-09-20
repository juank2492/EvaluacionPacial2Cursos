
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.EntityFrameworkCore;
using netBackend.Modelos;

var builder = WebApplication.CreateBuilder(args);

// Configuración de JWT
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = "EvaluacionCursosAPI",
            ValidAudience = "EvaluacionCursosAPI",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"] ?? "SuperSecretKey12345S!!!!!!!SuperHiperMegaSecretaParaNoDecrifar"))
        };
    });

// Registrar AppDbContext y cadena de conexión
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Configurar CORS para Angular
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular",
        policy => policy.WithOrigins("http://localhost:4200")
                        .AllowAnyHeader()
                        .AllowAnyMethod());
});

// Add services to the container.
builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();


var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Usar CORS para Angular
app.UseCors("AllowAngular");

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();


// Crear usuario administrador semilla
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    // Verificar si existe el usuario admin
    if (!db.Usuarios.Any(u => u.Rol == "Admin"))
    {
        var persona = new netBackend.Modelos.Persona
        {
            Nombre = "Admin",
            Apellido = "Root",
            Email = "admin@admin.com"
        };
        db.Personas.Add(persona);
        db.SaveChanges();

        var usuario = new netBackend.Modelos.Usuario
        {
            PersonaId = persona.PersonaId,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123*"),
            Rol = "Admin",
            IsActivo = true
        };
        db.Usuarios.Add(usuario);
        db.SaveChanges();
    }
}

app.Run();
