import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../services/api.service';

interface Persona {
  personaId: number;
  nombre: string;
  apellido: string;
  email: string;
}

interface Usuario {
  usuarioId: number;
  personaId: number;
  passwordHash: string;
  rol: string;
  isActivo: boolean;
  persona?: Persona;
}

interface Estudiante {
  estudianteId: number;
  personaId: number;
  fechaNacimiento: string; // ISO date
  persona?: Persona;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.css']
})
export class UsuariosComponent implements OnInit {
  usuarios: Usuario[] = [];
  personas: Persona[] = [];
  estudiantes: Estudiante[] = [];
  form: FormGroup;
  loading = false;
  saving = false;
  error: string | null = null;
  success: string | null = null;
  showFormModal = false;
  showDeleteModal = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedUsuario: Usuario | null = null;
  roles: string[] = ['Admin', 'Docente', 'Estudiante'];

  constructor(private api: ApiService, private fb: FormBuilder) {
    this.form = this.fb.group({
      personaNombre: ['', Validators.required],
      personaApellido: ['', Validators.required],
      personaEmail: ['', [Validators.required, Validators.email]],
      rol: ['', Validators.required],
      password: ['', [Validators.minLength(6)]],
      fechaNacimiento: [''],
      isActivo: [true]
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  trackByUsuarioId(_: number, usuario: Usuario): number {
    return usuario.usuarioId;
  }

  get personaNombre(): string {
    if (!this.selectedUsuario?.personaId) {
      return '';
    }
    const persona = this.personas.find((p) => p.personaId === this.selectedUsuario?.personaId);
    return persona ? `${persona.nombre} ${persona.apellido}`.trim() : '';
  }

  loadInitialData(): void {
    this.loading = true;
    forkJoin({
      usuarios: this.api.get<Usuario[]>('Usuarios'),
      personas: this.api.get<Persona[]>('Personas'),
      estudiantes: this.api.get<Estudiante[]>('Estudiantes')
    }).subscribe({
      next: ({ usuarios, personas, estudiantes }) => {
        this.usuarios = usuarios;
        this.personas = personas;
        this.estudiantes = estudiantes || [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo cargar la informacion de usuarios.';
        this.loading = false;
      }
    });
  }

  refreshUsuarios(): void {
    this.api.get<Usuario[]>('Usuarios').subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo actualizar la lista de usuarios.';
      }
    });
  }

  openCreateModal(): void {
    this.modalMode = 'create';
    this.selectedUsuario = null;
    this.form.reset({ personaNombre: '', personaApellido: '', personaEmail: '', rol: '', password: '', fechaNacimiento: '', isActivo: true });
    this.showFormModal = true;
    this.error = null;
    this.success = null;
  }

  openEditModal(usuario: Usuario): void {
    this.modalMode = 'edit';
    this.selectedUsuario = { ...usuario };
    // Si el usuario tiene una relación de estudiante, intentar obtener la fecha desde la lista cargada
    let fecha = '';
    if (usuario.personaId) {
      const estudiante = this.estudiantes.find(e => e.personaId === usuario.personaId);
      if (estudiante) fecha = estudiante.fechaNacimiento || '';
    }
    this.form.reset({
      personaNombre: usuario.persona?.nombre || '',
      personaApellido: usuario.persona?.apellido || '',
      personaEmail: usuario.persona?.email || '',
      rol: usuario.rol,
      password: '',
      fechaNacimiento: fecha,
      isActivo: usuario.isActivo
    });
    this.showFormModal = true;
    this.error = null;
    this.success = null;
  }

  openDeleteModal(usuario: Usuario): void {
    this.selectedUsuario = usuario;
    this.showDeleteModal = true;
    this.error = null;
    this.success = null;
  }

  closeModals(): void {
    this.showFormModal = false;
    this.showDeleteModal = false;
    this.modalMode = 'create';
    this.selectedUsuario = null;
  }

  submitForm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { personaNombre, personaApellido, personaEmail, rol, password, isActivo } = this.form.value;

    // En creación, la contraseña en texto plano es requerida
    if (this.modalMode === 'create' && !password?.trim()) {
      this.error = 'Debes proporcionar una contraseña para el usuario.';
      return;
    }

    this.saving = true;

    if (this.modalMode === 'create') {
      // 1) Crear la persona
      const personaPayload = {
        nombre: personaNombre.trim(),
        apellido: personaApellido.trim(),
        email: personaEmail.trim()
      };

      console.log('POST /api/Personas payload:', personaPayload);
      this.api.post<typeof personaPayload, Persona>('Personas', personaPayload).subscribe({
        next: (createdPersona) => {
          const afterPersona = (createdPersona: Persona) => {
            // 2) Si rol es Estudiante, crear Estudiante antes de crear Usuario
            const createUsuario = (personaIdToUse: number) => {
              const usuarioPayload: Partial<Usuario> = {
                personaId: personaIdToUse,
                rol,
                isActivo: Boolean(isActivo),
                passwordHash: password?.trim() || ''
              };

              console.log('POST /api/Usuarios payload:', usuarioPayload);
              this.api.post<Partial<Usuario>, Usuario>('Usuarios', usuarioPayload as any).subscribe({
                next: () => {
                  this.success = 'Usuario creado correctamente.';
                  this.saving = false;
                  this.closeModals();
                  this.refreshUsuarios();
                },
                error: (err) => {
                  console.error('Error creating usuario:', err);
                  if (err?.error) {
                    try {
                      this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
                    } catch (e) {
                      this.error = 'No se pudo crear el usuario (error desconocido).';
                    }
                  } else {
                    this.error = err.message || 'No se pudo crear el usuario.';
                  }
                  this.saving = false;
                }
              });
            };

            if (rol === 'Estudiante') {
              const fecha = this.form.get('fechaNacimiento')?.value;
              const estudiantePayload = {
                personaId: createdPersona.personaId,
                fechaNacimiento: fecha || null
              };
              console.log('POST /api/Estudiantes payload:', estudiantePayload);
              this.api.post<typeof estudiantePayload, Estudiante>('Estudiantes', estudiantePayload).subscribe({
                next: (createdEstudiante) => {
                  // luego crear usuario usando el personaId
                  createUsuario(createdPersona.personaId);
                },
                error: (err) => {
                  console.error('Error creating estudiante:', err);
                  if (err?.error) {
                    try {
                      this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
                    } catch (e) {
                      this.error = 'No se pudo crear el estudiante (error desconocido).';
                    }
                  } else {
                    this.error = err.message || 'No se pudo crear el estudiante.';
                  }
                  this.saving = false;
                }
              });
            } else {
              createUsuario(createdPersona.personaId);
            }
          };

          afterPersona(createdPersona);
        },
        error: (err) => {
          console.error('Error creating persona:', err);
          if (err?.error) {
            try {
              this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
            } catch (e) {
              this.error = 'No se pudo crear la persona asociada (error desconocido).';
            }
          } else {
            this.error = err.message || 'No se pudo crear la persona asociada.';
          }
          this.saving = false;
        }
      });

    } else if (this.selectedUsuario) {
      // Edición: actualizar Persona y luego Usuario
      const personaUpdate = {
        personaId: this.selectedUsuario.personaId,
        nombre: personaNombre.trim(),
        apellido: personaApellido.trim(),
        email: personaEmail.trim()
      };

      this.api.put<typeof personaUpdate, Persona>(`Personas/${personaUpdate.personaId}`, personaUpdate).subscribe({
        next: () => {
          const updateUsuarioFlow = () => {
            const usuarioUpdate: Partial<Usuario> = {
              usuarioId: this.selectedUsuario!.usuarioId,
              personaId: personaUpdate.personaId,
              rol,
              isActivo: Boolean(isActivo)
            };
            if (password?.trim()) {
              usuarioUpdate.passwordHash = password.trim();
            }

            this.api.put<Partial<Usuario>, Usuario>(`Usuarios/${this.selectedUsuario!.usuarioId}`, usuarioUpdate as any).subscribe({
              next: () => {
                this.success = 'Usuario actualizado correctamente.';
                this.saving = false;
                this.closeModals();
                this.refreshUsuarios();
              },
              error: (err) => {
                console.error('Error updating usuario:', err);
                if (err?.error) {
                  try {
                    this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
                  } catch (e) {
                    this.error = 'No se pudo actualizar el usuario (error desconocido).';
                  }
                } else {
                  this.error = err.message || 'No se pudo actualizar el usuario.';
                }
                this.saving = false;
              }
            });
          };

          if (rol === 'Estudiante') {
            // buscar si existe estudiante asociado a esta persona
            const existingEst = this.estudiantes.find(e => e.personaId === personaUpdate.personaId);
            const fecha = this.form.get('fechaNacimiento')?.value;
            if (existingEst) {
              const estudianteUpdate = {
                estudianteId: existingEst.estudianteId,
                personaId: personaUpdate.personaId,
                fechaNacimiento: fecha || existingEst.fechaNacimiento
              };
              this.api.put<typeof estudianteUpdate, Estudiante>(`Estudiantes/${existingEst.estudianteId}`, estudianteUpdate).subscribe({
                next: () => updateUsuarioFlow(),
                error: (err) => {
                  console.error('Error updating estudiante:', err);
                  if (err?.error) {
                    try {
                      this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
                    } catch (e) {
                      this.error = 'No se pudo actualizar el estudiante (error desconocido).';
                    }
                  } else {
                    this.error = err.message || 'No se pudo actualizar el estudiante.';
                  }
                  this.saving = false;
                }
              });
            } else {
              const estudiantePayload = { personaId: personaUpdate.personaId, fechaNacimiento: fecha || null };
              this.api.post<typeof estudiantePayload, Estudiante>('Estudiantes', estudiantePayload).subscribe({
                next: () => updateUsuarioFlow(),
                error: (err) => {
                  console.error('Error creating estudiante:', err);
                  if (err?.error) {
                    try {
                      this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
                    } catch (e) {
                      this.error = 'No se pudo crear el estudiante (error desconocido).';
                    }
                  } else {
                    this.error = err.message || 'No se pudo crear el estudiante.';
                  }
                  this.saving = false;
                }
              });
            }
          } else {
            updateUsuarioFlow();
          }
        },
        error: (err) => {
          console.error('Error updating persona:', err);
          if (err?.error) {
            try {
              this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
            } catch (e) {
              this.error = 'No se pudo actualizar la persona asociada (error desconocido).';
            }
          } else {
            this.error = err.message || 'No se pudo actualizar la persona asociada.';
          }
          this.saving = false;
        }
      });
    }
  }

  confirmDelete(): void {
    if (!this.selectedUsuario) {
      return;
    }
    this.saving = true;
    console.log('DELETE /api/Usuarios/', this.selectedUsuario.usuarioId);
    this.api.delete<void>(`Usuarios/${this.selectedUsuario.usuarioId}`).subscribe({
      next: () => {
        this.success = 'Usuario eliminado correctamente.';
        this.saving = false;
        this.closeModals();
        this.refreshUsuarios();
      },
      error: (err) => {
        console.error('Error deleting usuario:', err);
        if (err?.error) {
          try {
            this.error = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
          } catch (e) {
            this.error = 'No se pudo eliminar el usuario (error desconocido).';
          }
        } else {
          this.error = err.message || 'No se pudo eliminar el usuario.';
        }
        this.saving = false;
      }
    });
  }

  personaDisplay(personaId: number): string {
    const persona = this.personas.find((p) => p.personaId === personaId);
    return persona ? `${persona.nombre} ${persona.apellido}`.trim() : 'Sin persona asignada';
  }
}
