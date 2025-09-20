using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using netBackend.Modelos;

namespace netBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InscripcionesController : ControllerBase
    {
        private readonly AppDbContext _context;
        public InscripcionesController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Inscripcion>>> Get() => await _context.Inscripciones.Include(i => i.Curso).Include(i => i.Estudiante).ToListAsync();

        [HttpGet("{id}")]
        public async Task<ActionResult<Inscripcion>> Get(int id)
        {
            var inscripcion = await _context.Inscripciones.Include(i => i.Curso).Include(i => i.Estudiante).FirstOrDefaultAsync(i => i.InscripcionId == id);
            return inscripcion == null ? NotFound() : Ok(inscripcion);
        }

        [HttpPost]
        public async Task<ActionResult<Inscripcion>> Post(Inscripcion inscripcion)
        {
            _context.Inscripciones.Add(inscripcion);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = inscripcion.InscripcionId }, inscripcion);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Inscripcion inscripcion)
        {
            if (id != inscripcion.InscripcionId) return BadRequest();
            _context.Entry(inscripcion).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var inscripcion = await _context.Inscripciones.FindAsync(id);
            if (inscripcion == null) return NotFound();
            _context.Inscripciones.Remove(inscripcion);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
