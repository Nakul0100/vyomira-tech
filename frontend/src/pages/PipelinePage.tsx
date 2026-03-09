import { useState, useEffect } from 'react';
import { DndContext, closestCorners, type DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { User, GripVertical } from 'lucide-react';
import Header from '../components/layout/Header';
import Badge from '../components/ui/Badge';
import { pipelineApi, mandateApi } from '../services/api';
import type { PipelineEntry, PipelineStage, JobMandate } from '../types';
import { themeConfig } from '../config/theme.config';

interface KanbanCardProps {
  entry: PipelineEntry;
}

function KanbanCard({ entry }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: entry.id,
    data: { stage: entry.stage },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-2">
        <button {...attributes} {...listeners} className="mt-0.5 cursor-grab text-gray-400 hover:text-gray-600">
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100">
              <User className="h-3.5 w-3.5 text-primary-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{entry.candidateName}</p>
              <p className="text-xs text-gray-500 truncate">{entry.candidateCurrentRole || 'No role specified'}</p>
            </div>
          </div>
          {entry.aiMatchScore != null && (
            <div className="mt-2">
              <Badge variant={entry.aiMatchScore >= 80 ? 'success' : entry.aiMatchScore >= 60 ? 'warning' : 'danger'}>
                AI Score: {entry.aiMatchScore}%
              </Badge>
            </div>
          )}
          {entry.notes && <p className="mt-2 text-xs text-gray-500 line-clamp-2">{entry.notes}</p>}
        </div>
      </div>
    </div>
  );
}

export default function PipelinePage() {
  const [mandates, setMandates] = useState<JobMandate[]>([]);
  const [selectedMandate, setSelectedMandate] = useState<string>('');
  const [pipeline, setPipeline] = useState<Record<PipelineStage, PipelineEntry[]>>({
    SOURCED: [], AI_SCREENED: [], TECHNICAL_ROUND: [], CLIENT_SUBMISSION: [], INTERVIEW: [], OFFERED: [], HIRED: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  useEffect(() => {
    loadMandates();
  }, []);

  useEffect(() => {
    if (selectedMandate) loadPipeline(selectedMandate);
  }, [selectedMandate]);

  const loadMandates = async () => {
    try {
      const response = await mandateApi.list({ size: 100, status: 'OPEN' });
      const data = response.data.content || response.data;
      setMandates(Array.isArray(data) ? data : []);
      if (Array.isArray(data) && data.length > 0) setSelectedMandate(data[0].id);
    } catch {
      setMandates([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPipeline = async (mandateId: string) => {
    try {
      const response = await pipelineApi.getKanban(mandateId);
      const kanbanData = response.data;
      const newPipeline: Record<PipelineStage, PipelineEntry[]> = {
        SOURCED: [], AI_SCREENED: [], TECHNICAL_ROUND: [], CLIENT_SUBMISSION: [], INTERVIEW: [], OFFERED: [], HIRED: [],
      };
      for (const [stage, entries] of Object.entries(kanbanData)) {
        if (stage in newPipeline) {
          newPipeline[stage as PipelineStage] = entries as PipelineEntry[];
        }
      }
      setPipeline(newPipeline);
    } catch {
      // Keep empty pipeline
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const entryId = active.id as string;
    const overId = over.id as string;

    // Determine target stage
    let targetStage: PipelineStage | null = null;
    for (const stage of Object.keys(pipeline) as PipelineStage[]) {
      if (stage === overId || pipeline[stage].some((e) => e.id === overId)) {
        targetStage = stage;
        break;
      }
    }

    if (!targetStage) return;

    // Find source stage
    let sourceStage: PipelineStage | null = null;
    let movedEntry: PipelineEntry | null = null;
    for (const stage of Object.keys(pipeline) as PipelineStage[]) {
      const entry = pipeline[stage].find((e) => e.id === entryId);
      if (entry) {
        sourceStage = stage;
        movedEntry = entry;
        break;
      }
    }

    if (!sourceStage || !movedEntry || sourceStage === targetStage) return;

    // Optimistic update
    const newPipeline = { ...pipeline };
    newPipeline[sourceStage] = newPipeline[sourceStage].filter((e) => e.id !== entryId);
    newPipeline[targetStage] = [...newPipeline[targetStage], { ...movedEntry, stage: targetStage }];
    setPipeline(newPipeline);

    // API call
    try {
      await pipelineApi.updateStage(entryId, targetStage);
    } catch {
      // Revert on failure
      loadPipeline(selectedMandate);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <Header title="Recruitment Pipeline" />
      <div className="p-6">
        {/* Mandate Selector */}
        <div className="mb-6">
          <select
            value={selectedMandate}
            onChange={(e) => setSelectedMandate(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            {mandates.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} - {m.companyName}
              </option>
            ))}
            {mandates.length === 0 && <option value="">No open mandates</option>}
          </select>
        </div>

        {/* Kanban Board */}
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {themeConfig.pipelineStages.map((stageConfig) => {
              const stage = stageConfig.key as PipelineStage;
              const entries = pipeline[stage] || [];
              return (
                <div key={stage} className="flex-shrink-0 w-72">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: stageConfig.color }} />
                      <h3 className="text-sm font-semibold text-gray-700">{stageConfig.label}</h3>
                    </div>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600">
                      {entries.length}
                    </span>
                  </div>
                  <SortableContext items={entries.map((e) => e.id)} strategy={verticalListSortingStrategy} id={stage}>
                    <div className="min-h-[200px] space-y-2 rounded-xl bg-gray-100 p-2">
                      {entries.map((entry) => (
                        <KanbanCard key={entry.id} entry={entry} />
                      ))}
                      {entries.length === 0 && (
                        <div className="flex h-24 items-center justify-center text-xs text-gray-400">
                          Drop candidates here
                        </div>
                      )}
                    </div>
                  </SortableContext>
                </div>
              );
            })}
          </div>
        </DndContext>
      </div>
    </div>
  );
}
