import { type ResumeContent } from '../../types';
import { Mail, Phone, MapPin, Globe, Linkedin, Github } from 'lucide-react';

interface ResumePreviewProps {
  content: ResumeContent;
  template?: string;
  scale?: number;
}

export default function ResumePreview({ content, template = 'modern', scale = 0.6 }: ResumePreviewProps) {
  const info = content?.personalInfo ?? {};
  const exp  = content?.experience  ?? [];
  const edu  = content?.education   ?? [];
  const skills = content?.skills    ?? {};
  const projects = content?.projects ?? [];

  const allSkills = [
    ...(skills.technical ?? []),
    ...(skills.soft ?? []),
    ...(skills.certifications ?? []),
  ];

  return (
    <div
      className="origin-top-left"
      style={{ transform: `scale(${scale})`, width: `${100 / scale}%`, height: `${100 / scale}%` }}
    >
      <div className="bg-white text-gray-900 w-[794px] min-h-[1123px] p-10 shadow-2xl font-sans">

        {/* Header */}
        <div className={`mb-6 ${template === 'modern' ? 'border-l-4 border-indigo-600 pl-4' : template === 'creative' ? 'bg-indigo-600 text-white -mx-10 -mt-10 px-10 pt-10 pb-6 mb-8' : ''}`}>
          <h1 className={`text-3xl font-black tracking-tight ${template === 'creative' ? 'text-white' : 'text-gray-900'}`}>
            {info.name || 'Your Name'}
          </h1>
          {info.summary && (
            <p className={`text-sm mt-2 leading-relaxed ${template === 'creative' ? 'text-indigo-100' : 'text-gray-600'}`}>
              {info.summary}
            </p>
          )}
          <div className={`flex flex-wrap gap-3 mt-3 text-xs ${template === 'creative' ? 'text-indigo-100' : 'text-gray-500'}`}>
            {info.email    && <span className="flex items-center gap-1"><Mail    className="w-3 h-3" />{info.email}</span>}
            {info.phone    && <span className="flex items-center gap-1"><Phone   className="w-3 h-3" />{info.phone}</span>}
            {info.location && <span className="flex items-center gap-1"><MapPin  className="w-3 h-3" />{info.location}</span>}
            {info.linkedin && <span className="flex items-center gap-1"><Linkedin className="w-3 h-3" />{info.linkedin}</span>}
            {info.github   && <span className="flex items-center gap-1"><Github  className="w-3 h-3" />{info.github}</span>}
            {info.website  && <span className="flex items-center gap-1"><Globe   className="w-3 h-3" />{info.website}</span>}
          </div>
        </div>

        <div className={template === 'modern' ? 'grid grid-cols-3 gap-6' : ''}>
          {/* Main column */}
          <div className={template === 'modern' ? 'col-span-2 space-y-5' : 'space-y-5'}>

            {/* Experience */}
            {exp.length > 0 && (
              <section>
                <SectionTitle title="Experience" template={template} />
                <div className="space-y-4">
                  {exp.map((e, i) => (
                    <div key={i}>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{e.title}</p>
                          <p className="text-indigo-600 text-xs font-semibold">{e.company}</p>
                        </div>
                        <p className="text-gray-400 text-xs whitespace-nowrap ml-4">
                          {e.startDate} – {e.current ? 'Present' : e.endDate}
                        </p>
                      </div>
                      {e.description && <p className="text-gray-600 text-xs mt-1 leading-relaxed">{e.description}</p>}
                      {e.achievements?.length > 0 && (
                        <ul className="mt-1.5 space-y-0.5">
                          {e.achievements.map((a: string, j: number) => (
                            <li key={j} className="text-gray-600 text-xs flex gap-2">
                              <span className="text-indigo-500 flex-shrink-0">▸</span>
                              {a}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <section>
                <SectionTitle title="Projects" template={template} />
                <div className="space-y-3">
                  {projects.map((p, i) => (
                    <div key={i}>
                      <p className="font-bold text-gray-900 text-sm">{p.name}</p>
                      {p.description && <p className="text-gray-600 text-xs mt-0.5">{p.description}</p>}
                      {p.technologies?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {p.technologies.map((t: string) => (
                            <span key={t} className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-medium">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar (modern) or bottom section */}
          <div className={template === 'modern' ? 'space-y-5' : 'grid grid-cols-2 gap-6 mt-5'}>

            {/* Education */}
            {edu.length > 0 && (
              <section>
                <SectionTitle title="Education" template={template} />
                <div className="space-y-3">
                  {edu.map((e, i) => (
                    <div key={i}>
                      <p className="font-bold text-gray-900 text-xs">{e.degree} in {e.field}</p>
                      <p className="text-indigo-600 text-xs">{e.institution}</p>
                      <p className="text-gray-400 text-[10px]">{e.startDate} – {e.endDate}</p>
                      {e.gpa && <p className="text-gray-500 text-[10px]">GPA: {e.gpa}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Skills */}
            {allSkills.length > 0 && (
              <section>
                <SectionTitle title="Skills" template={template} />
                <div className="flex flex-wrap gap-1.5">
                  {allSkills.map(s => (
                    <span key={s} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-medium border border-gray-200">
                      {s}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ title, template }: { title: string; template: string }) {
  if (template === 'modern') {
    return (
      <h2 className="text-xs font-black uppercase tracking-widest text-indigo-600 mb-2 pb-1 border-b border-indigo-100">
        {title}
      </h2>
    );
  }
  return (
    <h2 className="text-sm font-black uppercase tracking-wider text-gray-700 mb-2 pb-1 border-b-2 border-gray-900">
      {title}
    </h2>
  );
}
