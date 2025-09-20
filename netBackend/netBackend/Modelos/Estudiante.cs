namespace netBackend.Modelos
{
    public class Estudiante
    {
        public int EstudianteId { get; set; }
        public int PersonaId { get; set; }
        public DateTime FechaNacimiento { get; set; }
        public Persona Persona { get; set; }
    }
}
