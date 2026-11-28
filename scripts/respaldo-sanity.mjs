/**
 * Descarga una copia del contenido de Sanity a src/content/para-respaldo/.
 *
 * Es la red de seguridad: si alguien borra un plato o una categoría desde el
 * Studio, este script recupera la última versión conocida (y el historial de
 * git conserva las anteriores).
 *
 * Uso:
 *   pnpm respaldo:sanity
 *
 * Requiere SANITY_API_READ_TOKEN en .env (o SANITY_API_WRITE_TOKEN).
 *
 * NO sobrescribe los JSON de trabajo: escribe en `src/content/para-respaldo/`,
 * que está en .gitignore para no ensuciar el repo con copias automáticas.
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { createClient } = require('@sanity/client');

/* ── Carga manual de .env (el script corre con node pelado) ── */
function cargarEnv(ruta = '.env') {
  try {
    for (const linea of readFileSync(ruta, 'utf8').split('\n')) {
      const limpia = linea.trim();
      if (!limpia || limpia.startsWith('#')) continue;
      const [nombre, ...resto] = limpia.split('=');
      const valor = resto.join('=').trim();
      if (nombre && valor && !process.env[nombre]) process.env[nombre] = valor;
    }
  } catch {
    // Sin .env: se usan las variables del entorno, si las hay
  }
}
cargarEnv();

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET ?? 'production';
const token = process.env.SANITY_API_READ_TOKEN ?? process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error(
    'Faltan variables: define SANITY_PROJECT_ID y SANITY_API_READ_TOKEN en .env',
  );
  process.exit(1);
}

const cliente = createClient({ projectId, dataset, token, apiVersion: '2024-10-01' });

const DESTINO = join(process.cwd(), 'src/content/para-respaldo');
mkdirSync(DESTINO, { recursive: true });

/**
 * Normaliza una imagen de Sanity a su URL del CDN.
 * Acepta tanto el asset (`{ asset: { _ref } }`) como una URL ya plana.
 */
function imagenAPlaina(imagen) {
  if (!imagen) return undefined;
  if (typeof imagen === 'string') return imagen;
  return imagen.asset?.url ?? undefined;
}

const categorias = await cliente.fetch(`
  *[_type == "categoriaMenu"] | order(orden asc) {
    titulo, grupo, descripcion, orden,
    items[]{ id, nombre, descripcion, precio, badge, "imagen": imagen.asset->url }
  }
`);

const sedes = await cliente.fetch(`
  *[_type == "sede"] | order(orden asc) {
    nombre, ciudad, orden, modalidades,
    horarios[]{ dias, apertura, cierre },
    direccion, centroComercial, local, comoLlegar, whatsapp
  }
`);

const destacados = await cliente.fetch(`
  *[_type == "destacado"] | order(orden asc) {
    id, nombre, descripcion, precio, badge, orden, "imagen": imagen.asset->url
  }
`);

let archivos = 0;

for (const categoria of categorias) {
  const datos = {
    ...categoria,
    items: categoria.items.map((item) => ({
      ...item,
      imagen: imagenAPlaina(item.imagen),
    })),
  };
  const slug = categoria.titulo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  writeFileSync(
    join(DESTINO, `menu-${slug}.json`),
    JSON.stringify(datos, null, 2),
    'utf8',
  );
  archivos++;
}

for (const sede of sedes) {
  const slug = sede.nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  writeFileSync(join(DESTINO, `sede-${slug}.json`), JSON.stringify(sede, null, 2), 'utf8');
  archivos++;
}

for (const destacado of destacados) {
  writeFileSync(
    join(DESTINO, `destacado-${destacado.id}.json`),
    JSON.stringify({ ...destacado, imagen: imagenAPlaina(destacado.imagen) }, null, 2),
    'utf8',
  );
  archivos++;
}

console.log(
  `✓ Respaldo guardado en src/content/para-respaldo/ (${archivos} archivos: ` +
    `${categorias.length} categorías, ${sedes.length} sedes, ${destacados.length} destacados).`,
);
