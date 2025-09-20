namespace netBackend.Modelos
{
    public class Inscripcion
    {
        public int InscripcionId { get; set; }
        public int CursoId { get; set; }
        public int EstudianteId { get; set; }
        public DateTime FechaInscripcion { get; set; }
        public string Estado { get; set; }
        public Curso? Curso { get; set; }
        public Estudiante? Estudiante { get; set; }
    }
}
