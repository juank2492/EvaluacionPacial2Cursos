using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using netBackend.Modelos;
// Usings de depuración eliminados

namespace netBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsuariosController : ControllerBase
    {
        private readonly AppDbContext _context;
        public UsuariosController(AppDbContext context) => _context = context;

        // Debug endpoint eliminado

        [HttpGet]
        public async Task<ActionResult> Get()
        {
            try
            {
                var usuarios = await _context.Usuarios.Include(u => u.Persona).ToListAsync();
                return Ok(usuarios);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult> Get(int id)
        {
            try
            {
                var usuario = await _context.Usuarios.Include(u => u.Persona).FirstOrDefaultAsync(u => u.UsuarioId == id);
                if (usuario == null) return NotFound(new { error = "No encontrado" });
                return Ok(usuario);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult> Post(Usuario usuario)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    // Devolver los errores de validación para que el cliente los muestre
                    var errors = ModelState.ToDictionary(kvp => kvp.Key, kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray());
                    return BadRequest(new { title = "One or more validation errors occurred.", status = 400, errors });
                }
                
                // Si llega una contraseña en texto plano en PasswordHash, la convertimos a hash antes de guardar
                if (!string.IsNullOrWhiteSpace(usuario.PasswordHash))
                {
                    usuario.PasswordHash = BCrypt.Net.BCrypt.HashPassword(usuario.PasswordHash);
                }

                _context.Usuarios.Add(usuario);
                await _context.SaveChangesAsync();
                return CreatedAtAction(nameof(Get), new { id = usuario.UsuarioId }, usuario);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Usuario usuario)
        {
            try
            {
                if (id != usuario.UsuarioId) return BadRequest(new { error = "ID no coincide" });

                var existing = await _context.Usuarios.FindAsync(id);
                if (existing == null) return NotFound(new { error = "No encontrado" });

                // Actualizar campos simples
                existing.PersonaId = usuario.PersonaId;
                existing.Rol = usuario.Rol;
                existing.IsActivo = usuario.IsActivo;

                // Si se envía una nueva contraseña (texto plano), la hasheamos y la guardamos
                if (!string.IsNullOrWhiteSpace(usuario.PasswordHash))
                {
                    existing.PasswordHash = BCrypt.Net.BCrypt.HashPassword(usuario.PasswordHash);
                }

                _context.Entry(existing).State = EntityState.Modified;
                await _context.SaveChangesAsync();
                return Ok(existing);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var usuario = await _context.Usuarios.FindAsync(id);
                if (usuario == null) return NotFound(new { error = "No encontrado" });
                _context.Usuarios.Remove(usuario);
                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}
