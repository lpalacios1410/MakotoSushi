import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { esquemaCategoria, esquemaSede, esquemaDestacado } from './lib/esquemas';

/**
 * Categorías del menú con sus platos (fuente: página actual de Google Sites).
 * Cada archivo JSON es una categoría; `precio` es la referencia en dólares.
 *
 * Nota: estos JSON son la fuente local de respaldo. Cuando el CMS (Sanity)
 * está configurado, el contenido publicado allí toma su lugar (ver src/lib/contenido.ts).
 */
const menu = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/menu' }),
  schema: esquemaCategoria,
});

/**
 * Sedes del restaurante (fuente: página actual de Google Sites).
 * El campo `whatsapp` alimenta el envío de pedidos por sede (checkout del carrito).
 */
const sedes = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/sedes' }),
  schema: esquemaSede,
});

/**
 * Platos destacados de la portada (grilla "Nuestro Catálogo Exclusivo" de la home).
 *
 * Respaldo local: cuando el CMS está configurado, estos documentos de Sanity
 * (`_type == "destacado"`) toman su lugar (ver src/lib/contenido.ts).
 */
const destacados = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/destacados' }),
  schema: esquemaDestacado,
});

export const collections = { menu, sedes, destacados };
