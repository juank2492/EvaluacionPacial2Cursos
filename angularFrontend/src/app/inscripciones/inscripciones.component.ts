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

interface Estudiante {
  estudianteId: number;
  personaId: number;
  fechaNacimiento: string;
  persona?: Persona;
}

interface Curso {
  cursoId: number;
  nombre: string;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
}

interface Inscripcion {
  inscripcionId: number;
  cursoId: number;
  estudianteId: number;
  fechaInscripcion: string;
  estado: string;
  curso?: Curso;
  estudiante?: Estudiante;
}

@Component({
  selector: 'app-inscripciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './inscripciones.component.html',
  styleUrls: ['./inscripciones.component.css']
})
export class InscripcionesComponent implements OnInit {
  inscripciones: Inscripcion[] = [];
  cursos: Curso[] = [];
  estudiantes: Estudiante[] = [];
  form: FormGroup;
  estados: string[] = ['Pendiente', 'Activa', 'Completada', 'Cancelada'];
  loading = false;
  saving = false;
  error: string | null = null;
  success: string | null = null;
  showFormModal = false;
  showDeleteModal = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedInscripcion: Inscripcion | null = null;

  constructor(private api: ApiService, private fb: FormBuilder) {
    this.form = this.fb.group({
      cursoId: ['', Validators.required],
      estudianteId: ['', Validators.required],
      fechaInscripcion: ['', Validators.required],
      estado: ['Pendiente', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  trackByInscripcionId(_: number, inscripcion: Inscripcion): number {
    return inscripcion.inscripcionId;
  }

  loadInitialData(): void {
    this.loading = true;
    forkJoin({
      inscripciones: this.api.get<Inscripcion[]>('Inscripciones'),
      cursos: this.api.get<Curso[]>('Cursos'),
      estudiantes: this.api.get<Estudiante[]>('Estudiantes')
    }).subscribe({
      next: ({ inscripciones, cursos, estudiantes }) => {
        this.cursos = cursos;
        this.estudiantes = estudiantes;
        this.inscripciones = inscripciones.map((item) => ({
          ...item,
          curso: item.curso ?? cursos.find((curso) => curso.cursoId === item.cursoId),
          estudiante:
            item.estudiante ?? estudiantes.find((estudiante) => estudiante.estudianteId === item.estudianteId)
        }));
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo cargar la informacion de inscripciones.';
        this.loading = false;
      }
    });
  }

  refreshInscripciones(): void {
    this.api.get<Inscripcion[]>('Inscripciones').subscribe({
      next: (inscripciones) => {
        this.inscripciones = inscripciones.map((item) => ({
          ...item,
          curso: item.curso ?? this.cursos.find((curso) => curso.cursoId === item.cursoId),
          estudiante:
            item.estudiante ?? this.estudiantes.find((estudiante) => estudiante.estudianteId === item.estudianteId)
        }));
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo actualizar la lista de inscripciones.';
      }
    });
  }

  openCreateModal(): void {
    this.modalMode = 'create';
    this.selectedInscripcion = null;
    this.form.reset({ cursoId: '', estudianteId: '', fechaInscripcion: this.today(), estado: 'Pendiente' });
    this.showFormModal = true;
    this.error = null;
    this.success = null;
  }

  openEditModal(inscripcion: Inscripcion): void {
    this.modalMode = 'edit';
    this.selectedInscripcion = { ...inscripcion };
    this.form.reset({
      cursoId: inscripcion.cursoId,
      estudianteId: inscripcion.estudianteId,
      fechaInscripcion: this.toInputDate(inscripcion.fechaInscripcion),
      estado: inscripcion.estado
    });
    this.showFormModal = true;
    this.error = null;
    this.success = null;
  }

  openDeleteModal(inscripcion: Inscripcion): void {
    this.selectedInscripcion = inscripcion;
    this.showDeleteModal = true;
    this.error = null;
    this.success = null;
  }

  closeModals(): void {
    this.showFormModal = false;
    this.showDeleteModal = false;
    this.modalMode = 'create';
    this.selectedInscripcion = null;
  }

  submitForm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { cursoId, estudianteId, fechaInscripcion, estado } = this.form.value;
    const payload: Inscripcion = {
      inscripcionId: this.modalMode === 'edit' ? this.selectedInscripcion?.inscripcionId || 0 : 0,
      cursoId: Number(cursoId),
      estudianteId: Number(estudianteId),
      fechaInscripcion: new Date(fechaInscripcion).toISOString(),
      estado: estado
    };

    this.saving = true;
    if (this.modalMode === 'create') {
      this.api.post<Inscripcion, Inscripcion>('Inscripciones', payload).subscribe({
        next: () => {
          this.success = 'Inscripcion creada correctamente.';
          this.saving = false;
          this.closeModals();
          this.refreshInscripciones();
        },
        error: (err) => {
          this.error = err.error?.error || 'No se pudo crear la inscripcion.';
          this.saving = false;
        }
      });
    } else if (this.selectedInscripcion) {
      this.api.put<Inscripcion, Inscripcion>(`Inscripciones/${this.selectedInscripcion.inscripcionId}`, payload).subscribe({
        next: () => {
          this.success = 'Inscripcion actualizada correctamente.';
          this.saving = false;
          this.closeModals();
          this.refreshInscripciones();
        },
        error: (err) => {
          this.error = err.error?.error || 'No se pudo actualizar la inscripcion.';
          this.saving = false;
        }
      });
    }
  }

  confirmDelete(): void {
    if (!this.selectedInscripcion) {
      return;
    }
    this.saving = true;
    this.api.delete<void>(`Inscripciones/${this.selectedInscripcion.inscripcionId}`).subscribe({
      next: () => {
        this.success = 'Inscripcion eliminada correctamente.';
        this.saving = false;
        this.closeModals();
        this.refreshInscripciones();
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo eliminar la inscripcion.';
        this.saving = false;
      }
    });
  }

  cursoNombre(id: number): string {
    const curso = this.cursos.find((item) => item.cursoId === id);
    return curso?.nombre || 'Curso sin asignar';
  }

  estudianteNombre(id: number): string {
    const estudiante = this.estudiantes.find((item) => item.estudianteId === id);
    const persona = estudiante?.persona;
    if (persona) {
      return `${persona.nombre} ${persona.apellido}`.trim();
    }
    return estudiante ? `Estudiante ${estudiante.estudianteId}` : 'Estudiante sin asignar';
  }

  estadoBadge(estado: string): string {
    switch ((estado || '').toLowerCase()) {
      case 'activa':
        return 'bg-success-subtle text-success';
      case 'completada':
        return 'bg-primary-subtle text-primary';
      case 'cancelada':
        return 'bg-danger-subtle text-danger';
      default:
        return 'bg-warning-subtle text-warning';
    }
  }

  private toInputDate(value: string): string {
    if (!value) {
      return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return date.toISOString().slice(0, 10);
  }

  private today(): string {
    return this.toInputDate(new Date().toISOString());
  }
}
