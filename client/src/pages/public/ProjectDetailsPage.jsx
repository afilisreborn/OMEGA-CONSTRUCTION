import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Calendar, UserCheck, Banknote } from 'lucide-react';
import api from '../../services/api';
import { formatBDT, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, ErrorState } from '../../components/StateFeedback';

export default function ProjectDetailsPage() {
  const { id } = useParams();

  const { data: project, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['project-detail', id],
    queryFn: async () => (await api.get(`/projects/${id}`)).data.data,
  });

  if (isLoading) return <LoadingSpinner label="Loading project dossier..." />;
  if (isError || !project) return <ErrorState message={error?.message} onRetry={refetch} />;

  return (
    <div className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-600 hover:text-black"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="border border-neutral-200 bg-neutral-50">
              <img
                src={project.imageUrl}
                alt={project.title}
                className="w-full aspect-[16/10] object-cover"
              />
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-3">
                Engineering Scope & Description
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">{project.description}</p>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-3">
                Required Structural Materials
              </h2>
              {project.requiredMaterials?.length > 0 ? (
                <div className="border border-neutral-200 divide-y divide-neutral-200">
                  {project.requiredMaterials.map((item, idx) => (
                    <div key={idx} className="px-4 py-3 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold text-black">
                          {item.material?.name || 'Material'}
                        </span>
                        <span className="ml-2 text-xs font-mono text-neutral-500">
                          {item.material?.sku}
                        </span>
                      </div>
                      <span className="font-mono font-semibold">
                        {item.quantityRequired} {item.material?.unit || 'Units'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-500">No bill of materials attached yet.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="border border-black p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-neutral-500">{project.code}</span>
                <StatusBadge status={project.status} />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight">{project.title}</h1>
              <p className="text-xs uppercase tracking-widest text-neutral-500">
                {project.category}
              </p>

              <div className="pt-2">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="uppercase tracking-wider text-neutral-500">Overall Progress</span>
                  <span className="font-mono font-bold">{project.progress}%</span>
                </div>
                <div className="w-full h-2 bg-neutral-200">
                  <div className="h-full bg-black" style={{ width: `${project.progress}%` }} />
                </div>
              </div>

              <div className="divide-y divide-neutral-200 border-t border-neutral-200 text-sm">
                <div className="py-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-neutral-500">
                    <MapPin className="w-4 h-4" /> Location
                  </span>
                  <span className="font-medium text-right">{project.location}</span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-neutral-500">
                    <Banknote className="w-4 h-4" /> Allocated Budget
                  </span>
                  <span className="font-mono font-bold">{formatBDT(project.budget)}</span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-neutral-500">
                    <UserCheck className="w-4 h-4" /> Project Manager
                  </span>
                  <span className="font-medium">{project.projectManager}</span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-neutral-500">
                    <Calendar className="w-4 h-4" /> Timeline
                  </span>
                  <span className="font-mono text-xs">
                    {formatDate(project.startDate)} → {formatDate(project.expectedCompletionDate)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
