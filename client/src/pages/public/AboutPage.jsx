import { Award, Compass, Shield, Users } from 'lucide-react';

export default function AboutPage() {
  const values = [
    {
      icon: Shield,
      title: 'Structural Integrity',
      desc: 'Zero compromise on material grade, load tolerances, and safety compliance.',
    },
    {
      icon: Compass,
      title: 'Architectural Precision',
      desc: 'Disciplined execution from geotechnical survey through final handover.',
    },
    {
      icon: Award,
      title: 'Transparent Supply',
      desc: 'Traceable sourcing, accurate weighbridge billing, and real-time stock control.',
    },
    {
      icon: Users,
      title: 'Collaborative Delivery',
      desc: 'Dedicated project managers aligned with client engineers and site supervisors.',
    },
  ];

  const team = [
    { name: 'Engr. A. K. M. Rezaul Karim', role: 'Managing Director & Chief Structural Engineer', exp: '22 Years' },
    { name: 'Farhana Yasmin', role: 'Head of Supply Chain & Procurement', exp: '14 Years' },
    { name: 'Engr. Tariq Mahmud', role: 'Director of Infrastructure & Bridges', exp: '17 Years' },
    { name: 'Engr. Nusrat Chowdhury', role: 'Lead Commercial Architecture & QA', exp: '12 Years' },
  ];

  return (
    <div className="bg-white">
      <section className="bg-black text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            About Omega Construction
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight mt-2 max-w-3xl">
            Building enduring infrastructure through disciplined engineering and material supply.
          </h1>
        </div>
      </section>

      <section className="py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-3">
              Company Background
            </h2>
            <p className="text-base text-neutral-800 leading-relaxed">
              Founded in Dhaka, Omega Construction integrates civil engineering execution with a
              centralized construction materials supply network. Our platform bridges the gap
              between raw material mills, regional logistics yards, and active construction sites.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="border border-neutral-200 p-6 bg-neutral-50">
              <h3 className="text-xs font-bold uppercase tracking-widest mb-2">Mission</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                To deliver certified structural materials and civil engineering projects on schedule
                with complete financial and inventory transparency.
              </p>
            </div>
            <div className="border border-neutral-200 p-6 bg-neutral-50">
              <h3 className="text-xs font-bold uppercase tracking-widest mb-2">Vision</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                To set the benchmark for modern, digitized infrastructure procurement and
                sustainable urban construction in South Asia.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight mb-8">Core Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="bg-white border border-neutral-200 p-6">
                  <Icon className="w-5 h-5 text-black mb-4" />
                  <h3 className="text-sm font-bold uppercase tracking-wider mb-2">{v.title}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight mb-8">Engineering Leadership</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <div key={member.name} className="border border-neutral-200 p-6 bg-white">
                <div className="w-12 h-12 bg-black text-white flex items-center justify-center text-sm font-bold mb-4">
                  {member.name
                    .split(' ')
                    .slice(-2)
                    .map((n) => n[0])
                    .join('')}
                </div>
                <h3 className="text-sm font-bold text-black">{member.name}</h3>
                <p className="text-xs text-neutral-600 mt-1">{member.role}</p>
                <div className="mt-4 pt-3 border-t border-neutral-100 text-[11px] font-mono text-neutral-500">
                  EXP: {member.exp}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
