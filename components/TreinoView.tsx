import React, { useMemo, useState } from 'react';
import {
  Plus,
  Target,
  Edit2,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  Calendar,
  X,
  FolderKanban
} from 'lucide-react';
import { WorkoutProject, WorkoutRoutine } from '../types';
import { WorkoutProjectDetails } from './WorkoutProjectDetails';

interface TreinoViewProps {
  data: any;
  actions: any;
}

type StatusFilter = 'Todos' | WorkoutProject['status'];

interface TimelineSummary {
  hasEndDate: boolean;
  percent: number;
  statusText: string;
  barColorClass: string;
  textColorClass: string;
  elapsedDays: number;
  totalDays: number;
}

function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatShortDate(dateStr?: string): string {
  const date = parseLocalDate(dateStr);
  if (!date) return '—';
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function computeProjectTimeline(
  startDate: string,
  endDate: string | undefined,
  status: WorkoutProject['status']
): TimelineSummary {
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);

  if (!start) {
    return {
      hasEndDate: false,
      percent: 0,
      statusText: 'Data inicial pendente',
      barColorClass: 'bg-slate-400',
      textColorClass: 'text-slate-500 dark:text-slate-400',
      elapsedDays: 0,
      totalDays: 0,
    };
  }

  const msPerDay = 86400000;
  const diffFromStart = Math.round((today.getTime() - start.getTime()) / msPerDay);

  if (!end) {
    if (diffFromStart < 0) {
      const daysUntilStart = Math.abs(diffFromStart);
      return {
        hasEndDate: false,
        percent: 0,
        statusText: `Inicia em ${daysUntilStart} ${daysUntilStart === 1 ? 'dia' : 'dias'}`,
        barColorClass: 'bg-slate-400',
        textColorClass: 'text-slate-500 dark:text-slate-400',
        elapsedDays: 0,
        totalDays: 0,
      };
    }

    return {
      hasEndDate: false,
      percent: 0,
      statusText:
        status === 'Finalizado'
          ? 'Ciclo concluído'
          : `${diffFromStart} ${diffFromStart === 1 ? 'dia ativo' : 'dias ativos'} · Sem prazo final`,
      barColorClass: status === 'Finalizado' ? 'bg-emerald-600' : 'bg-orange-600',
      textColorClass:
        status === 'Finalizado'
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-slate-600 dark:text-slate-300',
      elapsedDays: Math.max(0, diffFromStart),
      totalDays: 0,
    };
  }

  const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / msPerDay));
  const elapsedDays = Math.max(0, Math.min(totalDays, diffFromStart));
  const remainingDays = Math.round((end.getTime() - today.getTime()) / msPerDay);

  if (status === 'Finalizado') {
    return {
      hasEndDate: true,
      percent: 100,
      statusText: 'Ciclo concluído',
      barColorClass: 'bg-emerald-600',
      textColorClass: 'text-emerald-600 dark:text-emerald-400',
      elapsedDays: totalDays,
      totalDays,
    };
  }

  if (diffFromStart < 0) {
    const daysUntilStart = Math.abs(diffFromStart);
    return {
      hasEndDate: true,
      percent: 0,
      statusText: `Inicia em ${daysUntilStart} ${daysUntilStart === 1 ? 'dia' : 'dias'}`,
      barColorClass: 'bg-slate-400',
      textColorClass: 'text-slate-500 dark:text-slate-400',
      elapsedDays: 0,
      totalDays,
    };
  }

  if (remainingDays < 0) {
    return {
      hasEndDate: true,
      percent: 100,
      statusText: 'Prazo encerrado',
      barColorClass: 'bg-rose-600',
      textColorClass: 'text-rose-600 dark:text-rose-400',
      elapsedDays: totalDays,
      totalDays,
    };
  }

  const percent = Math.min(100, Math.max(0, Math.round((elapsedDays / totalDays) * 100)));

  if (status === 'Pausado') {
    return {
      hasEndDate: true,
      percent,
      statusText: `Pausado · ${remainingDays} ${remainingDays === 1 ? 'dia restante' : 'dias restantes'}`,
      barColorClass: 'bg-amber-500',
      textColorClass: 'text-amber-600 dark:text-amber-400',
      elapsedDays,
      totalDays,
    };
  }

  if (remainingDays === 0) {
    return {
      hasEndDate: true,
      percent: 100,
      statusText: 'Último dia previsto',
      barColorClass: 'bg-amber-500',
      textColorClass: 'text-amber-600 dark:text-amber-400',
      elapsedDays: totalDays,
      totalDays,
    };
  }

  const isNearEnd = remainingDays <= 3;
  return {
    hasEndDate: true,
    percent,
    statusText: `${remainingDays} ${remainingDays === 1 ? 'dia restante' : 'dias restantes'}`,
    barColorClass: isNearEnd ? 'bg-amber-500' : 'bg-orange-600',
    textColorClass: isNearEnd
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-slate-600 dark:text-slate-300',
    elapsedDays,
    totalDays,
  };
}

export const TreinoView: React.FC<TreinoViewProps> = ({ data, actions }) => {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<WorkoutProject | null>(null);
  const [selectedProject, setSelectedProject] = useState<WorkoutProject | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todos');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [projectForm, setProjectForm] = useState({
    name: '',
    objective: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    status: 'Planejado' as WorkoutProject['status'],
    priority: 'Média' as WorkoutProject['priority'],
  });

  const projects: WorkoutProject[] = data.workoutProjects || [];
  const routines: WorkoutRoutine[] = data.workoutRoutines || [];

  const summaryStats = useMemo(() => {
    const activeCount = projects.filter((p) => p.status === 'Em andamento').length;
    const plannedCount = projects.filter((p) => p.status === 'Planejado').length;
    const pausedCount = projects.filter((p) => p.status === 'Pausado').length;
    const completedCount = projects.filter((p) => p.status === 'Finalizado').length;
    const projectIds = new Set(projects.map((p) => p.id));
    const linkedRoutinesCount = routines.filter((r) => projectIds.has(r.projectId)).length;

    return {
      total: projects.length,
      activeCount,
      plannedCount,
      pausedCount,
      completedCount,
      linkedRoutinesCount,
    };
  }, [projects, routines]);

  const filteredProjects = useMemo(() => {
    if (statusFilter === 'Todos') return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const filterOptions: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'Todos', label: 'Todos', count: summaryStats.total },
    { value: 'Em andamento', label: 'Em andamento', count: summaryStats.activeCount },
    { value: 'Planejado', label: 'Planejado', count: summaryStats.plannedCount },
    { value: 'Pausado', label: 'Pausado', count: summaryStats.pausedCount },
    { value: 'Finalizado', label: 'Finalizado', count: summaryStats.completedCount },
  ];

  const handleOpenProjectModal = (project?: WorkoutProject) => {
    setConfirmDeleteId(null);
    if (project) {
      setEditingProject(project);
      setProjectForm({
        name: project.name,
        objective: project.objective,
        description: project.description || '',
        startDate: project.startDate,
        endDate: project.endDate || '',
        status: project.status,
        priority: project.priority,
      });
    } else {
      setEditingProject(null);
      setProjectForm({
        name: '',
        objective: '',
        description: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        status: 'Planejado',
        priority: 'Média',
      });
    }
    setIsProjectModalOpen(true);
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      actions.updateWorkoutProject?.(editingProject.id, projectForm);
    } else {
      actions.addWorkoutProject?.(projectForm);
    }
    setIsProjectModalOpen(false);
  };

  const statusConfig: Record<
    WorkoutProject['status'],
    { textClass: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    Planejado: {
      textClass: 'text-slate-600 dark:text-slate-300',
      Icon: Clock,
    },
    'Em andamento': {
      textClass: 'text-indigo-600 dark:text-indigo-400',
      Icon: PlayCircle,
    },
    Pausado: {
      textClass: 'text-amber-600 dark:text-amber-400',
      Icon: PauseCircle,
    },
    Finalizado: {
      textClass: 'text-emerald-600 dark:text-emerald-400',
      Icon: CheckCircle2,
    },
  };

  const priorityTextClass: Record<WorkoutProject['priority'], string> = {
    Alta: 'text-rose-600 dark:text-rose-400',
    Média: 'text-amber-600 dark:text-amber-400',
    Baixa: 'text-emerald-600 dark:text-emerald-400',
  };

  const activeSelectedProject = selectedProject
    ? projects.find((p) => p.id === selectedProject.id) || selectedProject
    : null;

  if (activeSelectedProject) {
    return (
      <div className="p-4 md:p-8">
        <WorkoutProjectDetails
          project={activeSelectedProject}
          onBack={() => setSelectedProject(null)}
          data={data}
          actions={actions}
        />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto animate-fade-in relative pb-32 space-y-6">
      {/* Cabeçalho Principal */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Central de Evolução Física
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Gerencie seus macro-ciclos de treino, acompanhe prazos e acesse suas fichas.
          </p>
        </div>

        <button
          onClick={() => handleOpenProjectModal()}
          className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 active:scale-[0.99] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Projeto</span>
        </button>
      </div>

      {/* Faixa de Resumo Rápido + Filtros por Status */}
      {projects.length > 0 && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-700/70">
            <div className="p-4 sm:px-6 sm:py-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total de Projetos
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {summaryStats.total}
              </div>
            </div>

            <div className="p-4 sm:px-6 sm:py-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Em Andamento
              </div>
              <div className="mt-1 text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {summaryStats.activeCount}
              </div>
            </div>

            <div className="p-4 sm:px-6 sm:py-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Finalizados
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {summaryStats.completedCount}
              </div>
            </div>

            <div className="p-4 sm:px-6 sm:py-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Fichas Vinculadas
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {summaryStats.linkedRoutinesCount}
              </div>
            </div>
          </div>

          {/* Filtro Segmentado por Status */}
          <div className="flex items-center justify-between gap-4 overflow-x-auto pb-1 no-scrollbar">
            <div
              role="tablist"
              aria-label="Filtrar projetos por status"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-xl"
            >
              {filterOptions.map((opt) => {
                const isSelected = statusFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setStatusFilter(opt.value)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`tabular-nums text-[11px] ${
                        isSelected
                          ? 'text-orange-600 dark:text-orange-400 font-bold'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo Principal: Zero State, Filtro Vazio ou Grade de Projetos */}
      {projects.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 p-10 sm:p-12 rounded-2xl border border-slate-200 dark:border-slate-700/80 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 bg-orange-50 dark:bg-orange-950/40 rounded-2xl border border-orange-100 dark:border-orange-900/40 flex items-center justify-center mb-4">
            <FolderKanban className="w-7 h-7 text-orange-600 dark:text-orange-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
            Nenhum projeto de evolução física criado
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
            Crie seu primeiro macro-ciclo, como "Retorno / Recomp" ou "Bulk Base", para organizar datas, objetivos e fichas de treino.
          </p>
          <button
            onClick={() => handleOpenProjectModal()}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Criar Primeiro Projeto</span>
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 p-10 rounded-2xl border border-slate-200 dark:border-slate-700/80 flex flex-col items-center justify-center text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-4">
            Nenhum projeto encontrado com o status "{statusFilter}".
          </p>
          <button
            onClick={() => setStatusFilter('Todos')}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Mostrar todos os projetos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProjects.map((proj) => {
            const timeline = computeProjectTimeline(proj.startDate, proj.endDate, proj.status);
            const StatusIcon = statusConfig[proj.status].Icon;
            const linkedRoutines = routines.filter((r) => r.projectId === proj.id).length;
            const isConfirmingDelete = confirmDeleteId === proj.id;

            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProject(proj)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProject(proj);
                  }
                }}
                className="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-7 border border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col cursor-pointer group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              >
                {/* Cabeçalho do Card: Título + Ações */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight truncate">
                      {proj.name}
                    </h3>

                    {/* Metadados limpos sem cápsulas */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${statusConfig[proj.status].textClass}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{proj.status}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className={`font-semibold ${priorityTextClass[proj.priority]}`}>
                        Prioridade {proj.priority}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {linkedRoutines} {linkedRoutines === 1 ? 'ficha' : 'fichas'}
                      </span>
                    </div>
                  </div>

                  {/* Ações rápidas */}
                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            actions.deleteWorkoutProject?.(proj.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenProjectModal(proj)}
                          aria-label={`Editar ${proj.name}`}
                          title="Editar projeto"
                          className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(proj.id)}
                          aria-label={`Excluir ${proj.name}`}
                          title="Excluir projeto"
                          className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Objetivo e Descrição */}
                <div className="mt-4 flex-1">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                    {proj.objective}
                  </p>
                  {proj.description && proj.description.trim() !== '' && (
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {proj.description}
                    </p>
                  )}
                </div>

                {/* Progresso Temporal */}
                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-700/70 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`text-xs font-semibold tabular-nums ${timeline.textColorClass}`}>
                      {timeline.statusText}
                    </span>
                    {timeline.hasEndDate && (
                      <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                        {timeline.percent}%
                      </span>
                    )}
                  </div>

                  {timeline.hasEndDate && (
                    <div
                      className="h-2 w-full bg-slate-100 dark:bg-slate-700/80 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={timeline.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progresso temporal do projeto ${proj.name}`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${timeline.barColorClass}`}
                        style={{ width: `${timeline.percent}%` }}
                      />
                    </div>
                  )}

                  {/* Rodapé: Datas alinhadas + Abertura */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                      <div>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 block">
                          Início
                        </span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                          {formatShortDate(proj.startDate)}
                        </span>
                      </div>

                      {proj.endDate && (
                        <div>
                          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 block">
                            Fim previsto
                          </span>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                            {formatShortDate(proj.endDate)}
                          </span>
                        </div>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400 whitespace-nowrap">
                      <span>Abrir projeto</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL PROJETO DE TREINO */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scale-in">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/70 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-orange-600" />
                <span>{editingProject ? 'Editar Projeto' : 'Novo Projeto de Evolução'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsProjectModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                aria-label="Fechar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProjectSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">
                  Nome do projeto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Retorno / Recomp, Bulk Base 2026..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  value={projectForm.name}
                  onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">
                  Objetivo principal *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Foco em reaprender movimentos e voltar a progredir carga"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  value={projectForm.objective}
                  onChange={(e) => setProjectForm({ ...projectForm, objective: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">
                  Descrição (opcional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Ex: Fase focada em progressão de carga, alto volume controlado e dieta em superávit"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 resize-none"
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Data Inicial *</span>
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white tabular-nums outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                    value={projectForm.startDate}
                    onChange={(e) => setProjectForm({ ...projectForm, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Data Final Prevista</span>
                  </label>
                  <input
                    type="date"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white tabular-nums outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                    value={projectForm.endDate}
                    onChange={(e) => setProjectForm({ ...projectForm, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">
                    Status
                  </label>
                  <select
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                    value={projectForm.status}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, status: e.target.value as WorkoutProject['status'] })
                    }
                  >
                    <option value="Planejado">Planejado</option>
                    <option value="Em andamento">Em andamento</option>
                    <option value="Pausado">Pausado</option>
                    <option value="Finalizado">Finalizado</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">
                    Prioridade
                  </label>
                  <select
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                    value={projectForm.priority}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, priority: e.target.value as WorkoutProject['priority'] })
                    }
                  >
                    <option value="Alta">Alta</option>
                    <option value="Média">Média</option>
                    <option value="Baixa">Baixa</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Target className="w-4 h-4" />
                  <span>{editingProject ? 'Salvar Alterações' : 'Criar Projeto'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
