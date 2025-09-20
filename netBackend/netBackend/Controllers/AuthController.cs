using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using netBackend.Modelos;

namespace netBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;
        public AuthController(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            try
            {
                var usuario = _context.Usuarios.Include(u => u.Persona).FirstOrDefault(u => u.Persona.Email == request.Email && u.IsActivo);
                if (usuario == null)
                    return Unauthorized(new { error = "Usuario o contraseña incorrectos" });

                if (usuario.Persona == null)
                    return BadRequest(new { error = "El usuario no tiene una persona asociada" });

                if (!BCrypt.Net.BCrypt.Verify(request.Password, usuario.PasswordHash))
                    return Unauthorized(new { error = "Usuario o contraseña incorrectos" });

                var claims = new[]
                {
                    new Claim(JwtRegisteredClaimNames.Sub, usuario.UsuarioId.ToString()),
                    new Claim(ClaimTypes.Role, usuario.Rol),
                    new Claim(JwtRegisteredClaimNames.Email, usuario.Persona.Email)
                };

                var jwtKey = _config["Jwt:Key"] ?? "SuperSecretKey12345S!!!!!!!SuperHiperMegaSecretaParaNoDecrifar";
                var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
                var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
                var token = new JwtSecurityToken(
                    issuer: "EvaluacionCursosAPI",
                    audience: "EvaluacionCursosAPI",
                    claims: claims,
                    expires: DateTime.Now.AddHours(2),
                    signingCredentials: creds
                );

                return Ok(new { token = new JwtSecurityTokenHandler().WriteToken(token) });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }

    public class LoginRequest
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }
}
