using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using netBackend.Modelos;

namespace netBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CursosController : ControllerBase
    {
        private readonly AppDbContext _context;
        public CursosController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult> Get()
        {
            try
            {
                var cursos = await _context.Cursos.ToListAsync();
                return Ok(cursos);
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
                var curso = await _context.Cursos.FindAsync(id);
                if (curso == null) return NotFound(new { error = "No encontrado" });
                return Ok(curso);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult> Post(Curso curso)
        {
            try
            {
                _context.Cursos.Add(curso);
                await _context.SaveChangesAsync();
                return CreatedAtAction(nameof(Get), new { id = curso.CursoId }, curso);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Curso curso)
        {
            try
            {
                if (id != curso.CursoId) return BadRequest(new { error = "ID no coincide" });
                _context.Entry(curso).State = EntityState.Modified;
                await _context.SaveChangesAsync();
                return Ok(curso);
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
                var curso = await _context.Cursos.FindAsync(id);
                if (curso == null) return NotFound(new { error = "No encontrado" });
                _context.Cursos.Remove(curso);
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
