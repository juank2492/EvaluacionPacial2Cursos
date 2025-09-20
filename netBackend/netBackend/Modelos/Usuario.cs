namespace netBackend.Modelos
{
    public class Usuario
    {
        public int UsuarioId { get; set; }
        public int PersonaId { get; set; }
        public string PasswordHash { get; set; }
        public string Rol { get; set; }
        public bool IsActivo { get; set; }
        // Hacer la propiedad anulable para que la deserialización no requiera el objeto Persona completo
        public Persona? Persona { get; set; }
    }
}
