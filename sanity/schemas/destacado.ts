/**
 * Plato destacado de la portada (la sección "Nuestro Catálogo Exclusivo" de la home).
 *
 * AntesVivía en `src/data/destacados.json`; ahora el personal lo edita aquí
 * desde el Studio, sin tocar código.
 */
import { defineField, defineType } from 'sanity';
import { badge } from './badge';

export const destacado = defineType({
  name: 'destacado',
  title: 'Plato Destacado (Portada)',
  type: 'document',
  fields: [
    defineField({
      name: 'id',
      title: 'Identificador',
      type: 'string',
      description: 'Único, sin espacios ni acentos (guiones permitidos). Ej.: "makoto-avocado-roll".',
      validation: (regla) => regla.required().regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones.'),
    }),
    defineField({
      name: 'nombre',
      title: 'Nombre',
      type: 'string',
      validation: (regla) => regla.required(),
    }),
    defineField({
      name: 'descripcion',
      title: 'Descripción',
      type: 'text',
      rows: 3,
      description: 'Ingredientes y detalles tal como aparecen en la carta.',
      validation: (regla) => regla.required(),
    }),
    defineField({
      name: 'precio',
      title: 'Precio (USD)',
      type: 'number',
      description: 'Precio de referencia en dólares (REF.). No incluye IVA ni el 10% de servicio.',
      validation: (regla) => regla.required().min(0),
    }),
    defineField({
      name: 'badge',
      title: 'Distintivo (opcional)',
      type: 'badge',
      description: 'Etiqueta destacada en la card del plato. Dejar vacío si no aplica.',
    }),
    defineField({
      name: 'imagen',
      title: 'Foto del plato',
      type: 'image',
      description:
        'Arrastra la foto desde tu computador. Se sube a Sanity y queda alojada (nunca se rompe el enlace).',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo (opcional)',
          type: 'string',
          description: 'Describe la foto para lectores de pantalla.',
        }),
      ],
    }),
    defineField({
      name: 'orden',
      title: 'Orden en la portada',
      type: 'number',
      description: 'Posición en la grilla de la home (1 = primero).',
      validation: (regla) => regla.required().min(0),
    }),
  ],
  preview: {
    select: { titulo: 'nombre', precio: 'precio', imagen: 'imagen' },
    prepare: ({ titulo, precio, imagen }) => ({
      title: titulo ?? 'Destacado',
      subtitle: precio != null ? `$${precio}` : 'sin precio',
      media: imagen,
    }),
  },
});
