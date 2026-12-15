import { useEffect, useState } from 'react';
import * as catalog from '../api/catalog.js';
import { ApiError } from '../api/http.js';

const errorMessage = (e, fallback) => (e instanceof ApiError ? e.message : fallback);

/*
 * Estado y acciones del catálogo. Todo dato de negocio viene del backend;
 * después de cada escritura se vuelve a leer el proyecto activo.
 * `notify` recibe los avisos para el usuario (toasts).
 */
const PROJECT_KEY = 'piolapis.project';

export function useCatalog(notify) {
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [workspace, setWorkspace] = useState(null); // { standards, entities, apis, audits }
  const [draft, setDraft] = useState(null);         // borrador del configurador de estándares
  const [loadError, setLoadError] = useState('');
  const [ready, setReady] = useState(false);       // true once the first project list has arrived
  const [demo, setDemo] = useState(undefined);
  const [selectedEndpoint, setSelectedEndpoint] = useState(0);

  const apis = workspace?.apis ?? [];
  const entities = workspace?.entities ?? [];
  const applied = workspace?.standards ?? null;   // reglas guardadas del proyecto activo
  const audits = workspace?.audits ?? {};          // auditoría calculada por el backend
  const api = apis.find((a) => a.id === demo) ?? apis[0];
  const audit = api ? audits[api.id] : null;
  const dirty = !!draft && !!applied && JSON.stringify(draft) !== JSON.stringify(applied);
  const project = projects.find((p) => p.id === activeProjectId) ?? null;

  const refreshProjects = async () => {
    const list = await catalog.listProjects();
    setProjects(list);
    return list;
  };

  // Carga el proyecto y reinicia la selección.
  const openProject = async (projectId) => {
    setActiveProjectId(projectId);
    localStorage.setItem(PROJECT_KEY, projectId);
    try {
      const ws = await catalog.loadWorkspace(projectId);
      setWorkspace(ws);
      setDraft(ws.standards);
      setDemo(ws.apis[0]?.id);
      setSelectedEndpoint(0);
      setLoadError('');
    } catch (e) {
      setWorkspace(null);
      setLoadError(errorMessage(e, 'No pudimos cargar el proyecto.'));
    }
  };

  // Vuelve a leer el proyecto activo después de una escritura.
  const reloadWorkspace = async () => {
    const ws = await catalog.loadWorkspace(activeProjectId);
    setWorkspace(ws);
    return ws;
  };

  useEffect(() => {
    (async () => {
      try {
        const list = await refreshProjects();
        const saved = localStorage.getItem(PROJECT_KEY);
        const pick = list.find((p) => p.id === saved) ?? list[0];
        if (pick) await openProject(pick.id);
      } catch (e) {
        setLoadError(errorMessage(e, 'No pudimos conectarnos con el servidor.'));
      } finally {
        setReady(true);
      }
    })();
    // Solo al montar: la carga inicial no depende de cambios posteriores.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeProject = (id) => {
    if (id !== activeProjectId) openProject(id);
  };

  const addProject = async (input) => {
    try {
      const created = await catalog.createProject(input);
      await refreshProjects();
      await openProject(created.id);
      notify(`Proyecto creado: ${created.name}`);
      return true;
    } catch (e) {
      // Field errors belong to the dialog, which shows them under each input.
      if (e instanceof ApiError && Object.keys(e.fields).length) throw e;
      notify(errorMessage(e, 'Algo salió mal. Intenta de nuevo.'));
      return false;
    }
  };

  const changeDemo = (id) => {
    setDemo(id);
    setSelectedEndpoint(0);
  };

  const saveStandards = async () => {
    const before = Object.fromEntries(apis.map((a) => [a.id, audits[a.id]?.score ?? 0]));
    try {
      await catalog.saveStandards(activeProjectId, draft);
      const ws = await reloadWorkspace();
      setDraft(ws.standards);
      const summary = ws.apis.map((a) => `${a.name} ${before[a.id]} → ${ws.audits[a.id].score}`).join(' · ');
      notify(ws.apis.length
        ? `Reglas de ${project?.name ?? ''} guardadas y APIs re-auditadas: ${summary}`
        : 'Reglas guardadas');
    } catch (e) {
      notify(errorMessage(e, 'Algo salió mal. Intenta de nuevo.'));
    }
  };

  // Devuelve true cuando la corrección se aplicó.
  const applyFix = async (finding) => {
    try {
      const result = await catalog.applyFinding(api.id, finding.id);
      await reloadWorkspace();
      const where = result.target === 'entities' ? 'al diccionario de entidades' : 'al contrato';
      notify(`Corrección aplicada ${where} · Madurez ${result.before} → ${result.after}`);
      return true;
    } catch (e) {
      notify(errorMessage(e, 'Algo salió mal. Intenta de nuevo.'));
      return false;
    }
  };

  const addEndpoint = async (endpointDraft) => {
    await catalog.addEndpoint(api.id, endpointDraft);
    const ws = await reloadWorkspace();
    const updated = ws.apis.find((a) => a.id === api.id);
    setSelectedEndpoint(Math.max(0, (updated?.endpoints.length ?? 1) - 1));
    notify(`Endpoint agregado a ${api.name}: ${endpointDraft.method} ${endpointDraft.path}`);
  };

  const createApi = async (input) => {
    const created = await catalog.createApi(activeProjectId, input);
    await reloadWorkspace();
    setDemo(created.id);
    setSelectedEndpoint(0);
    notify(`API registrada: ${created.name} ${created.version}`);
  };

  // Borrados y ediciones. Cada uno vuelve a leer lo que cambió para que la pantalla no quede desfasada.
  const deleteProject = async (id) => {
    await catalog.deleteProject(id);
    const list = await refreshProjects();
    if (list.length) {
      await openProject(list[0].id);
    } else {
      setActiveProjectId(null);
      setWorkspace(null);
      setDraft(null);
      setDemo(undefined);
    }
    notify('Proyecto eliminado');
  };

  const deleteApi = async (id) => {
    await catalog.deleteApi(id);
    const ws = await reloadWorkspace();
    setDemo(ws.apis[0]?.id);
    setSelectedEndpoint(0);
    notify('API eliminada');
  };

  const updateApi = async (id, input) => {
    await catalog.updateApi(id, input);
    await reloadWorkspace();
    notify('API actualizada');
  };

  const deleteEndpoint = async (apiId, endpointId) => {
    await catalog.deleteEndpoint(apiId, endpointId);
    await reloadWorkspace();
    setSelectedEndpoint(0);
    notify('Endpoint eliminado');
  };

  const entityActions = {
    importEntities: async (kind, text) => {
      const result = await catalog.importEntities(activeProjectId, { kind, text });
      await reloadWorkspace();
      return result;
    },
    createEntity: async (name) => {
      await catalog.createEntity(activeProjectId, name);
      await reloadWorkspace();
    },
    deleteEntity: async (id) => {
      await catalog.deleteEntity(id);
      await reloadWorkspace();
    },
    addField: async (entityId, name, type) => {
      await catalog.addEntityField(entityId, name, type);
      await reloadWorkspace();
    },
    removeField: async (entityId, fieldName) => {
      await catalog.removeEntityField(entityId, fieldName);
      await reloadWorkspace();
    },
  };

  return {
    projects, project, activeProjectId, workspace, loadError, ready,
    apis, entities, applied, audits, api, audit, dirty,
    draft, setDraft, demo, setDemo: changeDemo, selectedEndpoint, setSelectedEndpoint,
    changeProject, addProject, saveStandards, applyFix, addEndpoint, createApi, entityActions,
    deleteProject, deleteApi, updateApi, deleteEndpoint,
  };
}
