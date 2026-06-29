import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Save, Plus, Trash2, User, Briefcase,
  GraduationCap, Code, FolderOpen, Loader2, Eye, EyeOff, Layout
} from 'lucide-react';
import { resumeApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import TemplateSelector from '../../components/resume/TemplateSelector';
import ResumePreview from '../../components/resume/ResumePreview';
import toast from 'react-hot-toast';

const SECTIONS = [
  { id: 'template',    label: 'Template',    icon: Layout },
  { id: 'personal',   label: 'Personal',     icon: User },
  { id: 'experience', label: 'Experience',   icon: Briefcase },
  { id: 'education',  label: 'Education',    icon: GraduationCap },
  { id: 'skills',     label: 'Skills',       icon: Code },
  { id: 'projects',   label: 'Projects',     icon: FolderOpen },
];

export default function ResumeEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const isEdit = !!id;
  const [activeSection, setActiveSection] = useState('template');
  const [showPreview, setShowPreview] = useState(false);
  const [techSkillsInput, setTechSkillsInput] = useState('');
  const [softSkillsInput, setSoftSkillsInput] = useState('');

  const { data: existing } = useQuery({
    queryKey: ['resume', id],
    queryFn:  () => resumeApi.getById(id!).then(r => r.data.data.resume),
    enabled:  isEdit,
  });

  const { register, handleSubmit, control, reset, watch, setValue, formState: { isDirty } } = useForm({
    defaultValues: {
      title:      '',
      template:   'modern',
      jobTargets: [] as string[],
      content: {
        personalInfo: {
          name: user?.name || '', email: user?.email || '',
          phone: '', location: '', website: '', linkedin: '', github: '', summary: '',
        },
        experience: [] as any[],
        education:  [] as any[],
        skills:     { technical: [] as string[], soft: [] as string[], languages: [] as string[], certifications: [] as string[] },
        projects:   [] as any[],
      },
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        title:      existing.title,
        template:   existing.template,
        jobTargets: existing.jobTargets || [],
        content:    existing.content,
      });
    }
  }, [existing, reset]);

  const { fields: expFields,  append: addExp,  remove: removeExp  } = useFieldArray({ control, name: 'content.experience' });
  const { fields: eduFields,  append: addEdu,  remove: removeEdu  } = useFieldArray({ control, name: 'content.education'  });
  const { fields: projFields, append: addProj, remove: removeProj } = useFieldArray({ control, name: 'content.projects'   });

  const saveMutation = useMutation({
    mutationFn: (formData: any) =>
      isEdit ? resumeApi.update(id!, formData) : resumeApi.create(formData),
    onSuccess: (res) => {
      const savedId = res.data.data.resume._id;
      qc.invalidateQueries({ queryKey: ['resumes'] });
      qc.invalidateQueries({ queryKey: ['resume', id] });
      toast.success(isEdit ? 'Resume updated!' : 'Resume created!');
      if (!isEdit) navigate(`/resumes/${savedId}`);
    },
    onError: () => toast.error('Failed to save resume.'),
  });

  const watchedContent  = watch('content');
  const watchedTemplate = watch('template');
  const techSkills      = (watch('content.skills.technical') as string[]) || [];
  const softSkills      = (watch('content.skills.soft')      as string[]) || [];

  function addSkill(field: 'content.skills.technical' | 'content.skills.soft', input: string, setInput: (v: string) => void) {
    const current = watch(field) as string[];
    const tag     = input.trim();
    if (tag && !current.includes(tag)) {
      setValue(field, [...current, tag], { shouldDirty: true });
      setInput('');
    }
  }

  function removeSkill(field: 'content.skills.technical' | 'content.skills.soft', skill: string) {
    const current = watch(field) as string[];
    setValue(field, current.filter(s => s !== skill), { shouldDirty: true });
  }

  const inputCls = 'input-field text-sm py-2';
  const labelCls = 'block text-xs text-gray-400 mb-1.5 font-medium';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-4 flex-wrap">
        <Link to={isEdit ? `/resumes/${id}` : '/resumes'}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="section-title">{isEdit ? 'Edit Resume' : 'Create Resume'}</h1>
          <p className="section-subtitle">Build your resume section by section</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowPreview(!showPreview)}
            className="btn-secondary flex items-center gap-2 text-sm py-2.5">
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPreview ? 'Hide Preview' : 'Preview'}
          </button>
          <button onClick={handleSubmit(d => saveMutation.mutate(d))}
            disabled={saveMutation.isPending}
            className="btn-primary flex items-center gap-2 text-sm">
            {saveMutation.isPending
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <Save className="w-4 h-4" />}
            {saveMutation.isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      <div className={`grid gap-6 ${showPreview ? 'grid-cols-1 xl:grid-cols-5' : 'grid-cols-1 lg:grid-cols-4'}`}>
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="glass-card p-3 space-y-1 sticky top-6">
            <div className="mb-3 space-y-2">
              <div>
                <label className={labelCls}>Resume Title</label>
                <input {...register('title', { required: true })} placeholder="e.g. Senior Dev Resume" className={inputCls} />
              </div>
            </div>
            <div className="divider !my-2" />
            {SECTIONS.map(({ id: sid, label, icon: Icon }) => (
              <button key={sid} onClick={() => setActiveSection(sid)}
                className={`nav-item w-full text-left text-sm ${activeSection === sid ? 'active' : ''}`}>
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className={showPreview ? 'xl:col-span-2' : 'lg:col-span-3'}>
          <AnimatePresence mode="wait">
            <motion.div key={activeSection}
              initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>

              {/* ── Template ── */}
              {activeSection === 'template' && (
                <div className="glass-card space-y-5">
                  <h2 className="font-bold text-white flex items-center gap-2">
                    <Layout className="w-4 h-4 text-primary-400" /> Choose Template
                  </h2>
                  <TemplateSelector
                    value={watchedTemplate}
                    onChange={val => setValue('template', val, { shouldDirty: true })}
                  />
                </div>
              )}

              {/* ── Personal Info ── */}
              {activeSection === 'personal' && (
                <div className="glass-card space-y-4">
                  <h2 className="font-bold text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-primary-400" /> Personal Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {([
                      ['content.personalInfo.name',     'Full Name',     'John Doe'],
                      ['content.personalInfo.email',    'Email',         'john@example.com', 'email'],
                      ['content.personalInfo.phone',    'Phone',         '+1 (555) 000-0000'],
                      ['content.personalInfo.location', 'Location',      'San Francisco, CA'],
                      ['content.personalInfo.linkedin', 'LinkedIn URL',  'linkedin.com/in/johndoe'],
                      ['content.personalInfo.github',   'GitHub URL',    'github.com/johndoe'],
                      ['content.personalInfo.website',  'Website',       'johndoe.dev'],
                    ] as [string, string, string, string?][]).map(([name, label, placeholder, type]) => (
                      <div key={name}>
                        <label className={labelCls}>{label}</label>
                        <input {...register(name as any)} placeholder={placeholder} type={type || 'text'} className={inputCls} />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className={labelCls}>Professional Summary</label>
                    <textarea {...register('content.personalInfo.summary')}
                      placeholder="A compelling 2-3 sentence summary highlighting your expertise, achievements, and career goals..."
                      className="input-field text-sm resize-none h-28 w-full" />
                  </div>
                </div>
              )}

              {/* ── Experience ── */}
              {activeSection === 'experience' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-white flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-blue-400" /> Experience
                    </h2>
                    <button onClick={() => addExp({ title: '', company: '', location: '', startDate: '', endDate: '', current: false, description: '', achievements: [] })}
                      className="btn-secondary text-sm py-2 flex items-center gap-1.5">
                      <Plus className="w-4 h-4" /> Add Role
                    </button>
                  </div>
                  {expFields.length === 0 && (
                    <div className="glass-card text-center py-10 text-gray-500 text-sm">
                      No experience added yet. Click "Add Role" to start.
                    </div>
                  )}
                  {expFields.map((field, i) => (
                    <div key={field.id} className="glass-card space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-white">Position {i + 1}</h4>
                        <button onClick={() => removeExp(i)}
                          className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div><label className={labelCls}>Job Title</label><input {...register(`content.experience.${i}.title`)} placeholder="Senior Developer" className={inputCls} /></div>
                        <div><label className={labelCls}>Company</label><input {...register(`content.experience.${i}.company`)} placeholder="Acme Corp" className={inputCls} /></div>
                        <div><label className={labelCls}>Start Date</label><input {...register(`content.experience.${i}.startDate`)} placeholder="Jan 2022" className={inputCls} /></div>
                        <div><label className={labelCls}>End Date</label><input {...register(`content.experience.${i}.endDate`)} placeholder="Present" className={inputCls} /></div>
                        <div className="sm:col-span-2"><label className={labelCls}>Location</label><input {...register(`content.experience.${i}.location`)} placeholder="New York, NY" className={inputCls} /></div>
                      </div>
                      <div>
                        <label className={labelCls}>Description & Achievements</label>
                        <textarea {...register(`content.experience.${i}.description`)}
                          placeholder="• Increased performance by 40% through optimization&#10;• Led a team of 5 engineers&#10;• Built real-time dashboard serving 100K users"
                          className="input-field text-sm resize-none h-28 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Education ── */}
              {activeSection === 'education' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-white flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-yellow-400" /> Education
                    </h2>
                    <button onClick={() => addEdu({ degree: '', field: '', institution: '', startDate: '', endDate: '', gpa: '' })}
                      className="btn-secondary text-sm py-2 flex items-center gap-1.5">
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                  {eduFields.length === 0 && (
                    <div className="glass-card text-center py-10 text-gray-500 text-sm">No education added yet.</div>
                  )}
                  {eduFields.map((field, i) => (
                    <div key={field.id} className="glass-card space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-white">Education {i + 1}</h4>
                        <button onClick={() => removeEdu(i)} className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div><label className={labelCls}>Degree</label><input {...register(`content.education.${i}.degree`)} placeholder="Bachelor's of Science" className={inputCls} /></div>
                        <div><label className={labelCls}>Field of Study</label><input {...register(`content.education.${i}.field`)} placeholder="Computer Science" className={inputCls} /></div>
                        <div className="sm:col-span-2"><label className={labelCls}>Institution</label><input {...register(`content.education.${i}.institution`)} placeholder="MIT" className={inputCls} /></div>
                        <div><label className={labelCls}>Start Year</label><input {...register(`content.education.${i}.startDate`)} placeholder="2019" className={inputCls} /></div>
                        <div><label className={labelCls}>End Year</label><input {...register(`content.education.${i}.endDate`)} placeholder="2023" className={inputCls} /></div>
                        <div className="sm:col-span-2"><label className={labelCls}>GPA (optional)</label><input {...register(`content.education.${i}.gpa`)} placeholder="3.8/4.0" className={inputCls} /></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Skills ── */}
              {activeSection === 'skills' && (
                <div className="glass-card space-y-6">
                  <h2 className="font-bold text-white flex items-center gap-2">
                    <Code className="w-4 h-4 text-green-400" /> Skills
                  </h2>
                  {([
                    { label: 'Technical Skills', field: 'content.skills.technical' as const, skills: techSkills, input: techSkillsInput, setInput: setTechSkillsInput, placeholder: 'e.g. React, TypeScript, Node.js' },
                    { label: 'Soft Skills',      field: 'content.skills.soft'      as const, skills: softSkills, input: softSkillsInput, setInput: setSoftSkillsInput, placeholder: 'e.g. Leadership, Communication' },
                  ]).map(({ label, field, skills: list, input, setInput, placeholder }) => (
                    <div key={field}>
                      <label className={`${labelCls} text-sm`}>{label}</label>
                      <div className="flex gap-2 mb-3">
                        <input value={input} onChange={e => setInput(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(field, input, setInput); } }}
                          placeholder={placeholder} className="input-field text-sm py-2 flex-1" />
                        <button onClick={() => addSkill(field, input, setInput)} className="btn-secondary text-sm py-2 px-4">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {list?.map(s => (
                          <span key={s} onClick={() => removeSkill(field, s)}
                            className="badge-primary text-xs flex items-center gap-1 cursor-pointer
                              hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-colors">
                            {s} ×
                          </span>
                        ))}
                        {(!list || list.length === 0) && (
                          <p className="text-gray-600 text-xs">No {label.toLowerCase()} added yet.</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Projects ── */}
              {activeSection === 'projects' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-white flex items-center gap-2">
                      <FolderOpen className="w-4 h-4 text-purple-400" /> Projects
                    </h2>
                    <button onClick={() => addProj({ name: '', description: '', technologies: [], url: '', github: '' })}
                      className="btn-secondary text-sm py-2 flex items-center gap-1.5">
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                  {projFields.length === 0 && (
                    <div className="glass-card text-center py-10 text-gray-500 text-sm">No projects added yet.</div>
                  )}
                  {projFields.map((field, i) => (
                    <div key={field.id} className="glass-card space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-white">Project {i + 1}</h4>
                        <button onClick={() => removeProj(i)} className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div><label className={labelCls}>Project Name</label><input {...register(`content.projects.${i}.name`)} placeholder="SkillSync AI" className={inputCls} /></div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div><label className={labelCls}>Live URL</label><input {...register(`content.projects.${i}.url`)} placeholder="https://example.com" className={inputCls} /></div>
                        <div><label className={labelCls}>GitHub URL</label><input {...register(`content.projects.${i}.github`)} placeholder="https://github.com/..." className={inputCls} /></div>
                      </div>
                      <div>
                        <label className={labelCls}>Description</label>
                        <textarea {...register(`content.projects.${i}.description`)}
                          placeholder="Describe the project, your role, and the impact..."
                          className="input-field text-sm resize-none h-20 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Live Preview Panel */}
        {showPreview && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="xl:col-span-2 hidden xl:block">
            <div className="sticky top-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Live Preview</h3>
                <span className="badge-primary text-xs">{watchedTemplate}</span>
              </div>
              <div className="glass rounded-2xl overflow-hidden border border-white/10 h-[600px] overflow-y-auto">
                <ResumePreview
                  content={watchedContent as any}
                  template={watchedTemplate}
                  scale={0.55}
                />
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
