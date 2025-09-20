using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using netBackend.Modelos;

namespace netBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PersonasController : ControllerBase
    {
        private readonly AppDbContext _context;
        public PersonasController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult> Get()
        {
            try
            {
                var personas = await _context.Personas.ToListAsync();
                return Ok(personas);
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
                var persona = await _context.Personas.FindAsync(id);
                if (persona == null) return NotFound(new { error = "No encontrado" });
                return Ok(persona);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult> Post(Persona persona)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.ToDictionary(kvp => kvp.Key, kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray());
                    return BadRequest(new { title = "One or more validation errors occurred.", status = 400, errors });
                }

                _context.Personas.Add(persona);
                await _context.SaveChangesAsync();
                return CreatedAtAction(nameof(Get), new { id = persona.PersonaId }, persona);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Persona persona)
        {
            try
            {
                if (id != persona.PersonaId) return BadRequest(new { error = "ID no coincide" });
                _context.Entry(persona).State = EntityState.Modified;
                await _context.SaveChangesAsync();
                return Ok(persona);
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
                var persona = await _context.Personas.FindAsync(id);
                if (persona == null) return NotFound(new { error = "No encontrado" });
                _context.Personas.Remove(persona);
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
