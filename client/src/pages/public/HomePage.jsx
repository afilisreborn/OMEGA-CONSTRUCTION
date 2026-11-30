import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Building2,
  HardHat,
  Layers,
  ShieldCheck,
  Truck,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import { formatBDT } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';

export default function HomePage() {
  const { data: materialsData } = useQuery({
    queryKey: ['featured-materials'],
    queryFn: async () => (await api.get('/materials?featured=true&limit=4')).data.data,
  });

  const { data: projectsData } = useQuery({
    queryKey: ['featured-projects'],
    queryFn: async () => (await api.get('/projects?featured=true&limit=3')).data.data,
  });

  const services = [
    {
      icon: Building2,
      title: 'Infrastructure Development',
      desc: 'Bridges, elevated expressways, water treatment plants, and municipal civil works.',
    },
    {
      icon: HardHat,
      title: 'Commercial & Industrial Construction',
      desc: 'Grade-A high-rise towers, pre-engineered steel warehouses, and logistics hubs.',
    },
    {
      icon: Truck,
      title: 'Bulk Materials Supply',
      desc: 'Certified Portland cement, 500W TMT steel bars, ready-mix concrete, and aggregates.',
    },
    {
      icon: Compass,
      title: 'Engineering Solutions',
      desc: 'Structural consultancy, quantity surveying, and batch-controlled quality testing.',
    },
  ];

  const stats = [
    { value: '140+', label: 'Infrastructure Projects' },
    { value: '22+', label: 'Certified Material Lines' },
    { value: '99.4%', label: 'On-Time Site Dispatch' },
    { value: '18 Yrs', label: 'Engineering Excellence' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-black text-white border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-neutral-700 text-[11px] font-mono uppercase tracking-widest text-neutral-300">
              <span>ISO 9001:2015 // INFRASTRUCTURE & SUPPLY</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Precision Engineering. Structural Supply.
            </h1>
            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl leading-relaxed">
              Omega Construction delivers certified construction materials and turnkey civil
              infrastructure across Bangladesh. Built for engineers, contractors, and enterprise
              developers.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/materials"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors"
              >
                Explore Materials
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-neutral-600 text-white text-xs font-bold uppercase tracking-widest hover:border-white transition-colors"
              >
                View Projects
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-neutral-800 bg-neutral-950 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
                  Live Dispatch Readiness
                </span>
                <span className="px-2 py-0.5 bg-white text-black text-[10px] font-bold uppercase">
                  Active
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="border border-neutral-800 p-4 bg-black">
                    <div className="text-2xl font-bold tabular-nums">{s.value}</div>
                    <div className="text-[11px] text-neutral-400 uppercase tracking-wider mt-1">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-neutral-500 font-mono">
                DHAKA // CHATTOGRAM // SYLHET // KHULNA CORRIDORS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
                01 / Capabilities
              </span>
              <h2 className="text-3xl font-bold tracking-tight mt-2">
                Core Construction & Supply Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest border-b border-black pb-1 hover:opacity-70"
            >
              All Services <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.title}
                  className="border border-neutral-200 p-6 bg-white hover:border-black transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5 text-black" />
                    </div>
                    <h3 className="text-base font-bold tracking-tight mb-2">{srv.title}</h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">{srv.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Materials */}
      <section className="py-20 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
                02 / Materials Catalog
              </span>
              <h2 className="text-3xl font-bold tracking-tight mt-2">
                Featured Structural Materials
              </h2>
            </div>
            <Link
              to="/materials"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest border-b border-black pb-1 hover:opacity-70"
            >
              Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(materialsData || []).map((mat) => (
              <Link
                key={mat._id}
                to={`/materials/${mat._id}`}
                className="group bg-white border border-neutral-200 hover:border-black transition-colors flex flex-col"
              >
                <div className="aspect-[16/10] bg-neutral-100 border-b border-neutral-200 overflow-hidden">
                  <img
                    src={mat.imageUrl}
                    alt={mat.name}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-mono text-neutral-500 mb-1">{mat.sku}</div>
                    <h3 className="text-sm font-bold text-black line-clamp-2">{mat.name}</h3>
                  </div>
                  <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
                    <span className="text-base font-bold tabular-nums">
                      {formatBDT(mat.unitPrice)}
                      <span className="text-xs font-normal text-neutral-500"> / {mat.unit}</span>
                    </span>
                    <StatusBadge status={mat.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-20 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
                03 / Portfolio
              </span>
              <h2 className="text-3xl font-bold tracking-tight mt-2">
                Featured Infrastructure Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest border-b border-black pb-1 hover:opacity-70"
            >
              All Projects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(projectsData || []).map((proj) => (
              <Link
                key={proj._id}
                to={`/projects/${proj._id}`}
                className="group border border-neutral-200 bg-white hover:border-black transition-colors flex flex-col"
              >
                <div className="aspect-[16/10] bg-neutral-100 border-b border-neutral-200 overflow-hidden">
                  <img
                    src={proj.imageUrl}
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-mono text-neutral-500">{proj.code}</span>
                      <StatusBadge status={proj.status} />
                    </div>
                    <h3 className="text-base font-bold text-black">{proj.title}</h3>
                    <p className="text-xs text-neutral-500 mt-1">{proj.location}</p>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-neutral-500 uppercase tracking-wider">Progress</span>
                      <span className="font-mono font-semibold">{proj.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-200">
                      <div className="h-full bg-black" style={{ width: `${proj.progress}%` }} />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Omega */}
      <section className="py-20 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
              04 / Why Omega Construction
            </span>
            <h2 className="text-3xl font-bold tracking-tight mt-2 mb-6">
              Engineered for Reliability at Scale
            </h2>
            <div className="space-y-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Lab-Certified Material Quality',
                  desc: 'Every batch of Portland cement, 500W TMT steel, and ready-mix concrete is tested against BDS and ASTM standards.',
                },
                {
                  icon: Layers,
                  title: 'Real-Time Inventory & Dispatch',
                  desc: 'Transparent stock visibility, automated order tracking, and dedicated fleet logistics across major divisions.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Enterprise Procurement Control',
                  desc: 'Role-based project budgeting, supplier traceability, and auditable financial reporting.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4 p-4 bg-white border border-neutral-200">
                    <Icon className="w-5 h-5 text-black shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold">{item.title}</h3>
                      <p className="text-sm text-neutral-600 mt-1">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-black text-white p-8 sm:p-12 space-y-6">
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
              Start Procurement
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to source materials or partner on your next infrastructure project?
            </h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Sign in with our demonstration credentials to experience the full supply chain
              management platform, or submit a direct inquiry to our engineering desk.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/login"
                className="px-5 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-neutral-200"
              >
                Access Demo Portal
              </Link>
              <Link
                to="/contact"
                className="px-5 py-3 border border-neutral-600 text-white text-xs font-bold uppercase tracking-widest hover:border-white"
              >
                Contact Engineering
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
