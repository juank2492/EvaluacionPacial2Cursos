using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using netBackend.Modelos;
using System.Text.Json;

namespace netBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class InscripcionesController : ControllerBase
    {
        private readonly AppDbContext _context;
        public InscripcionesController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult> Get()
        {
            try
            {
                var inscripciones = await _context.Inscripciones.Include(i => i.Curso).Include(i => i.Estudiante).ToListAsync();
                return Ok(inscripciones);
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
                var inscripcion = await _context.Inscripciones.Include(i => i.Curso).Include(i => i.Estudiante).FirstOrDefaultAsync(i => i.InscripcionId == id);
                if (inscripcion == null) return NotFound(new { error = "No encontrado" });
                return Ok(inscripcion);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult> Post(Inscripcion inscripcion)
        {
            try
            {
                // DEBUG: imprimir objeto recibido para ayudar a diagnosticar payloads que generan 400
                try
                {
                    Console.WriteLine("DEBUG: Inscripcion recibida -> " + JsonSerializer.Serialize(inscripcion));
                }
                catch { }

                if (!ModelState.IsValid)
                {
                    var errors = ModelState.ToDictionary(kvp => kvp.Key, kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray());
                    try { Console.WriteLine("DEBUG: ModelState errors -> " + JsonSerializer.Serialize(errors)); } catch { }
                    return BadRequest(new { title = "One or more validation errors occurred.", status = 400, errors });
                }

                _context.Inscripciones.Add(inscripcion);
                await _context.SaveChangesAsync();
                return CreatedAtAction(nameof(Get), new { id = inscripcion.InscripcionId }, inscripcion);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Inscripcion inscripcion)
        {
            try
            {
                // DEBUG: imprimir objeto recibido en PUT
                try
                {
                    Console.WriteLine("DEBUG: Inscripcion (PUT) recibida -> " + JsonSerializer.Serialize(inscripcion));
                }
                catch { }

                if (id != inscripcion.InscripcionId) return BadRequest(new { error = "ID no coincide" });

                if (!ModelState.IsValid)
                {
                    var errors = ModelState.ToDictionary(kvp => kvp.Key, kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray());
                    try { Console.WriteLine("DEBUG: ModelState errors (PUT) -> " + JsonSerializer.Serialize(errors)); } catch { }
                    return BadRequest(new { title = "One or more validation errors occurred.", status = 400, errors });
                }

                _context.Entry(inscripcion).State = EntityState.Modified;
                await _context.SaveChangesAsync();
                return Ok(inscripcion);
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
                var inscripcion = await _context.Inscripciones.FindAsync(id);
                if (inscripcion == null) return NotFound(new { error = "No encontrado" });
                _context.Inscripciones.Remove(inscripcion);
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
