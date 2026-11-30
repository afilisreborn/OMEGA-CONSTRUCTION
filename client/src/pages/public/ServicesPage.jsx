import { Link } from 'react-router-dom';
import { Building2, HardHat, Route, PackageCheck, Compass, ArrowRight } from 'lucide-react';

const SERVICES = [
  {
    code: '01',
    icon: Building2,
    title: 'Infrastructure Development',
    desc: 'Large-scale civic infrastructure including bridges, flyovers, water treatment facilities, and flood-resilient embankments.',
    deliverables: ['Piling & Deep Foundations', 'Pre-stressed Concrete Girders', 'Municipal Utility Networks'],
  },
  {
    code: '02',
    icon: HardHat,
    title: 'Building Construction',
    desc: 'Turnkey commercial towers, institutional campuses, and pre-engineered industrial facilities built to seismic code.',
    deliverables: ['Post-Tensioned Slabs', 'Structural Steel Framing', 'Architectural Envelope'],
  },
  {
    code: '03',
    icon: Route,
    title: 'Road & Highway Construction',
    desc: '4-lane asphalt-concrete corridors, rigid pavements, box culverts, and heavy-load port container yards.',
    deliverables: ['Sub-base Stabilization', 'Bituminous Paving', 'Stormwater Drainage'],
  },
  {
    code: '04',
    icon: PackageCheck,
    title: 'Construction Material Supply',
    desc: 'Direct-from-mill procurement and fleet delivery of Portland cement, 500W TMT steel, bricks, sand, stone chips, and piping.',
    deliverables: ['Batch-Tested Cement & RMC', 'Certified 500W Rebar', 'Scheduled Fleet Dispatch'],
  },
  {
    code: '05',
    icon: Compass,
    title: 'Engineering Solutions',
    desc: 'Structural design review, bill of quantities (BOQ) estimation, and material laboratory testing.',
    deliverables: ['BOQ & Cost Estimation', 'Compressive Strength Testing', 'Site QA/QC Audits'],
  },
];

export default function ServicesPage() {
  return (
    <div className="bg-white">
      <section className="bg-black text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Services & Capabilities
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight mt-2">
            End-to-End Civil & Supply Solutions
          </h1>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.code}
                className="border border-neutral-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start hover:border-black transition-colors"
              >
                <div className="lg:col-span-1 text-xs font-mono text-neutral-400">{srv.code}</div>
                <div className="lg:col-span-4 flex items-start gap-4">
                  <div className="w-10 h-10 bg-black text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold tracking-tight">{srv.title}</h2>
                </div>
                <div className="lg:col-span-4 text-sm text-neutral-600 leading-relaxed">
                  {srv.desc}
                </div>
                <div className="lg:col-span-3 space-y-1.5">
                  {srv.deliverables.map((d) => (
                    <div key={d} className="text-xs font-mono text-neutral-800 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-black inline-block" />
                      {d}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 flex justify-end">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800"
          >
            Request Engineering Proposal
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
