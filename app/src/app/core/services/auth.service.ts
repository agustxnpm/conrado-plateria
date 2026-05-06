import { Injectable, signal, computed } from '@angular/core';

export type Rol = 'ADMIN' | 'VENDEDORA';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  sucursalId: number | null; // null = Admin (ve todas las sucursales)
  sucursalNombre: string | null;
}

interface UsuarioMock extends Usuario {
  password: string;
}

const USUARIOS_MOCK: UsuarioMock[] = [
  {
    id: 1,
    nombre: 'Admin',
    email: 'admin@admin.com',
    password: '123456',
    rol: 'ADMIN',
    sucursalId: null,
    sucursalNombre: null,
  },
  {
    id: 2,
    nombre: 'María González',
    email: 'mercedescentro@admin.com',
    password: '123456',
    rol: 'VENDEDORA',
    sucursalId: 1,
    sucursalNombre: 'Mercedes Centro',
  },
  {
    id: 3,
    nombre: 'Laura Rodríguez',
    email: 'mercedesnorte@admin.com',
    password: '123456',
    rol: 'VENDEDORA',
    sucursalId: 2,
    sucursalNombre: 'Mercedes Norte',
  },
  {
    id: 4,
    nombre: 'Ana Martínez',
    email: 'curuzu@admin.com',
    password: '123456',
    rol: 'VENDEDORA',
    sucursalId: 3,
    sucursalNombre: 'Curuzú Cuatiá',
  },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _usuarioActual = signal<Usuario | null>(null);

  readonly usuarioActual = this._usuarioActual.asReadonly();
  readonly estaAutenticado = computed(() => this._usuarioActual() !== null);
  readonly esAdmin = computed(() => this._usuarioActual()?.rol === 'ADMIN');

  login(email: string, password: string): boolean {
    const usuario = USUARIOS_MOCK.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!usuario) return false;

    const { password: _, ...usuarioSinPass } = usuario;
    this._usuarioActual.set(usuarioSinPass);
    return true;
  }

  logout(): void {
    this._usuarioActual.set(null);
  }

  getUsuariosMock(): { email: string; password: string; nombre: string; rol: string; sucursal: string }[] {
    return USUARIOS_MOCK.map(u => ({
      email: u.email,
      password: u.password,
      nombre: u.nombre,
      rol: u.rol,
      sucursal: u.sucursalNombre ?? 'Todas las sucursales',
    }));
  }
}
