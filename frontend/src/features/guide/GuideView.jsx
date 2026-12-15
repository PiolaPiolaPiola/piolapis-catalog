import { Box, Stack, Typography } from '@mui/material';
import { PixelChick } from '../../components/common/PixelChick.jsx';
import { Panel } from '../../components/common/Panel.jsx';

// Guía en formato README: una sola hoja de lectura con cómo usar la app.
const H = ({ children }) => (
  <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 1.25, fontSize: 22 }}>{children}</Typography>
);
const P = ({ children }) => (
  <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 1.25 }}>{children}</Typography>
);
const Code = ({ children }) => (
  <Box component="code" sx={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, px: 0.75, py: 0.25, borderRadius: '6px', bgcolor: 'action.hover' }}>{children}</Box>
);
const Row = ({ cells, head }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider', fontWeight: head ? 800 : 500 }}>
    {cells.map((c, i) => <Box key={i} sx={{ color: head ? 'text.primary' : i === 0 ? 'text.primary' : 'text.secondary', fontSize: 14.5 }}>{c}</Box>)}
  </Box>
);

export function GuideView() {
  return (
    <Panel sx={{ maxWidth: 840, mx: 'auto', p: { xs: 3, md: 5 } }}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <PixelChick size={56} />
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontSize: 30, lineHeight: 1.1 }}>PiolAPIs Catalog</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>Documenta tus APIs antes de escribirlas: contrato, entidades, reglas y auditoría en un solo lugar.</Typography>
        </Box>
      </Stack>

      <H>Empieza en 4 pasos</H>
      <P><b>1. Crea un proyecto.</b> En <i>Proyectos</i>, con «Nuevo proyecto». Cada proyecto tiene sus propias APIs, entidades y estándares.</P>
      <P><b>2. Define las entidades.</b> En <i>Entidades</i> agrega las que uses (por ejemplo, Paciente o Cita). Puedes escribirlas a mano o pegar un modelo: DDL con <Code>CREATE TABLE</Code>, Mermaid o DBML.</P>
      <P><b>3. Crea una API.</b> En <i>Catálogo</i>, con «Nueva API». Tienes dos caminos:</P>
      <P>— <b>Contract-First:</b> pegas un contrato OpenAPI y la app lo lee.<br />— <b>Data-First:</b> armas los endpoints desde el formulario y los campos de tus entidades.</P>
      <P><b>4. Audita y exporta.</b> En <i>Auditoría</i> ves hallazgos contra tus estándares y tu ADR.md. Aplica la corrección sugerida o ignórala. En <i>Exportar</i> descargas la API como OpenAPI, Postman o guía de integración.</P>

      <H>Módulos</H>
      <Row head cells={['Módulo', 'Para qué sirve']} />
      <Row cells={['Proyectos', 'Crear, abrir y borrar proyectos.']} />
      <Row cells={['Catálogo', 'APIs del proyecto activo y su explorador de endpoints.']} />
      <Row cells={['Entidades', 'Diccionario de entidades y campos reutilizables.']} />
      <Row cells={['Estándares', 'Reglas que toda API del proyecto debe cumplir: prefijo, paginación, headers, códigos y formatos.']} />
      <Row cells={['Auditoría', 'Puntaje de madurez, hallazgos y el ADR.md de la API.']} />
      <Row cells={['Exportar', 'OpenAPI, Postman y guía de integración.']} />
      <Row cells={['Guía', 'Esta página.']} />

      <H>Ejemplos incluidos</H>
      <P>El proyecto de ejemplo de cada empresa muestra un nivel distinto de cumplimiento. Revisa la Auditoría de cada una para ver por qué.</P>
      <Row head cells={['Empresa', 'Qué muestra']} />
      <Row cells={['Clínica Sonrisa Azul', 'Cumplimiento alto (100): ADR completo, paginación y códigos correctos.']} />
      <Row cells={['Ferretería El Clavo', 'Cumplimiento medio (76): headers declarados, pero sin sobre en todas las respuestas ni paginación.']} />
      <Row cells={['Tienda Luna', 'Cumplimiento bajo (63): contrato mínimo, sin respuestas, ADR ni headers.']} />

      <H>Métodos HTTP que usa la app</H>
      <P>La app habla con su API en el servidor. Estos son los métodos que usa y para qué:</P>
      <Row head cells={['Método', 'Uso en la app']} />
      <Row cells={['GET', 'Leer: lista de proyectos, workspace de un proyecto, auditoría y exportación.']} />
      <Row cells={['POST', 'Crear proyectos, APIs, endpoints, entidades y campos; importar modelos; aplicar correcciones.']} />
      <Row cells={['PUT', 'Guardar los estándares del proyecto completos.']} />
      <Row cells={['PATCH', 'Editar datos de una API: nombre, responsable o ADR.']} />
      <Row cells={['DELETE', 'Borrar proyectos, APIs, endpoints, entidades o campos.']} />

      <H>Códigos de respuesta</H>
      <Row head cells={['Código', 'Qué significa']} />
      <Row cells={['200 / 201', 'Listo. Los datos se guardaron o se leyeron bien.']} />
      <Row cells={['400', 'Dato no válido. El mensaje dice qué campo corregir.']} />
      <Row cells={['404', 'El proyecto, la API, la entidad o el endpoint no existe.']} />
      <Row cells={['409', 'No se puede borrar porque otro elemento depende de él. Borra primero los hijos.']} />
      <Row cells={['500', 'Error del servidor. Intenta de nuevo; si sigue, avísanos.']} />

      <H>Reglas al escribir</H>
      <P>— Los nombres, etiquetas y descripciones no pueden contener <Code>&lt;</Code> ni <Code>&gt;</Code>, ni HTML ni scripts.</P>
      <P>— La descripción de un proyecto admite hasta 500 caracteres. El ADR admite hasta 5 000.</P>
      <P>— Los campos de texto largo tienen alto fijo: hacen scroll dentro del cuadro.</P>
      <P>— Nada se borra si depende de otro: un proyecto con APIs o entidades, o una API con endpoints, primero debe vaciarse.</P>

      <H>Otras cosas útiles</H>
      <P>— El botón de la luna cambia entre modo claro y oscuro.</P>
      <P>— La URL recuerda la vista y el proyecto activo: recargar la página no te devuelve al inicio.</P>
      <P>— Esta versión no tiene inicio de sesión. Es un MVP para una hackathon: no uses datos reales de clientes.</P>
    </Panel>
  );
}
