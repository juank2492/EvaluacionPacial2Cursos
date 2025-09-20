using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using netBackend.Modelos;

namespace netBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class EstudiantesController : ControllerBase
    {
        private readonly AppDbContext _context;
        public EstudiantesController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult> Get()
        {
            try
            {
                var estudiantes = await _context.Estudiantes.Include(e => e.Persona).ToListAsync();
                return Ok(estudiantes);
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
                var estudiante = await _context.Estudiantes.Include(e => e.Persona).FirstOrDefaultAsync(e => e.EstudianteId == id);
                if (estudiante == null) return NotFound(new { error = "No encontrado" });
                return Ok(estudiante);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult> Post(Estudiante estudiante)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.ToDictionary(kvp => kvp.Key, kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray());
                    return BadRequest(new { title = "One or more validation errors occurred.", status = 400, errors });
                }

                _context.Estudiantes.Add(estudiante);
                await _context.SaveChangesAsync();
                return CreatedAtAction(nameof(Get), new { id = estudiante.EstudianteId }, estudiante);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Estudiante estudiante)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.ToDictionary(kvp => kvp.Key, kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray());
                    return BadRequest(new { title = "One or more validation errors occurred.", status = 400, errors });
                }

                if (id != estudiante.EstudianteId) return BadRequest(new { error = "ID no coincide" });
                _context.Entry(estudiante).State = EntityState.Modified;
                await _context.SaveChangesAsync();
                return Ok(estudiante);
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
                var estudiante = await _context.Estudiantes.FindAsync(id);
                if (estudiante == null) return NotFound(new { error = "No encontrado" });
                _context.Estudiantes.Remove(estudiante);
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
