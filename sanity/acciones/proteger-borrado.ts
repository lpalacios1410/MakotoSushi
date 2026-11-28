/**
 * Acciones de documento protegidas.
 *
 * El personal del restaurante edita el menú desde el Studio, pero no debería
 * poder borrar una categoría completa (ni sus platos y fotos) por un clic.
 * Aquí se ocultan las acciones destructivas a cualquier usuario que NO tenga
 * el rol de administrador del proyecto.
 *
 * La comprobación se hace en el momento de renderizar el botón, usando
 * `useCurrentUser()`, que devuelve los roles del usuario conectado.
 */
import type { DocumentActionComponent } from 'sanity';
import { useCurrentUser } from 'sanity';

/** Roles que pueden ver las acciones destructivas. */
const ROLES_CON_PERMISO = ['administrator'];

/** ¿El usuario actual tiene alguno de los roles permitidos? */
function tienePermiso(currentUser: ReturnType<typeof useCurrentUser>): boolean {
  if (!currentUser) return false;
  return currentUser.roles.some((rol) => ROLES_CON_PERMISO.includes(rol.name));
}

/**
 * Envuelve una acción de documento y la oculta si el usuario no tiene permiso.
 * Si el usuario sí tiene permiso, se comporta exactamente igual que la original.
 */
export function accionProtegida(originalAction: DocumentActionComponent): DocumentActionComponent {
  const AccionProtegida: DocumentActionComponent = (props) => {
    const currentUser = useCurrentUser();

    if (!tienePermiso(currentUser)) {
      // Sin permiso: la acción no aparece en el menú.
      return null;
    }

    return originalAction(props);
  };

  // Preserva el identificador para que el Studio la identifique igual que la original.
  AccionProtegida.action = originalAction.action;

  return AccionProtegida;
}

/** Acciones que se ocultan al personal sin rol de administrador. */
export const ACCIONES_PROTEGIDAS = ['delete', 'unpublish'] as const;
