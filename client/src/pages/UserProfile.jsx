import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const TABS = ['Personal', 'Education', 'Experience', 'Skills', 'Links'];

const emptyEducation = () => ({ degree: '', institution: '', startYear: '', endYear: '', grade: '' });
const emptyExperience = () => ({ title: '', company: '', startDate: '', endDate: '', description: '' });

const UserProfile = () => {
  const { user, updateUser } = useAuth();

  // ── form state ──────────────────────────────────────────
  const [activeTab, setActiveTab]   = useState('Personal');
  const [saving, setSaving]         = useState(false);
  const [toast, setToast]           = useState(null); // { type: 'success'|'error', msg }
  const [skillInput, setSkillInput] = useState('');

  const [form, setForm] = useState({
    name: '', email: '', phone: '', bio: '', location: '',
    skills: [],
    education: [],
    experience: [],
    links: { linkedin: '', github: '', portfolio: '' },
  });

  // ── load profile from API on mount ──────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await API.get('/users/profile');
        setForm({
          name:       data.name       || '',
          email:      data.email      || '',
          phone:      data.phone      || '',
          bio:        data.bio        || '',
          location:   data.location   || '',
          skills:     data.skills     || [],
          education:  data.education  || [],
          experience: data.experience || [],
          links: {
            linkedin:  data.links?.linkedin  || '',
            github:    data.links?.github    || '',
            portfolio: data.links?.portfolio || '',
          },
        });
      } catch { /* silent */ }
    };
    load();
  }, []);

  // ── helpers ─────────────────────────────────────────────
  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const handleBasicChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleLinkChange = (e) =>
    setForm((p) => ({ ...p, links: { ...p.links, [e.target.name]: e.target.value } }));

  // ── skills ───────────────────────────────────────────────
  const addSkill = () => {
    const s = skillInput.trim();
    if (!s || form.skills.includes(s)) return;
    setForm((p) => ({ ...p, skills: [...p.skills, s] }));
    setSkillInput('');
  };
  const removeSkill = (s) =>
    setForm((p) => ({ ...p, skills: p.skills.filter((x) => x !== s) }));

  // ── education ────────────────────────────────────────────
  const addEducation = () =>
    setForm((p) => ({ ...p, education: [...p.education, emptyEducation()] }));
  const removeEducation = (i) =>
    setForm((p) => ({ ...p, education: p.education.filter((_, idx) => idx !== i) }));
  const updateEducation = (i, field, value) =>
    setForm((p) => {
      const ed = [...p.education];
      ed[i] = { ...ed[i], [field]: value };
      return { ...p, education: ed };
    });

  // ── experience ───────────────────────────────────────────
  const addExperience = () =>
    setForm((p) => ({ ...p, experience: [...p.experience, emptyExperience()] }));
  const removeExperience = (i) =>
    setForm((p) => ({ ...p, experience: p.experience.filter((_, idx) => idx !== i) }));
  const updateExperience = (i, field, value) =>
    setForm((p) => {
      const ex = [...p.experience];
      ex[i] = { ...ex[i], [field]: value };
      return { ...p, experience: ex };
    });

  // ── save ─────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await API.put('/users/profile', form);
      updateUser(data.user);
      showToast('success', 'Profile saved successfully!');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* ── Toast ───────────────────────────────────────── */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all
            ${toast.type === 'success'
              ? 'bg-emerald-500 text-white'
              : 'bg-red-500 text-white'}`}
        >
          {toast.type === 'success' ? '✓ ' : '✕ '}{toast.msg}
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* ── Hero card ───────────────────────────────── */}
        <div className="relative bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          {/* gradient bar */}
          <div className="h-24 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />
          <div className="px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10">
              {/* Avatar */}
              <div className="w-20 h-20 rounded-2xl bg-white shadow-md border-4 border-white flex items-center justify-center text-2xl font-bold text-indigo-600 select-none shrink-0">
                {initials}
              </div>
              <div className="flex-1 pb-1">
                <h1 className="text-xl font-bold text-gray-900">{form.name || user?.name}</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {form.location || 'Location not set'} &bull;{' '}
                  <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                    Applicant
                  </span>
                </p>
              </div>
              {/* Save button (top-right) */}
              <button
                id="save-profile-btn"
                onClick={handleSave}
                disabled={saving}
                className="shrink-0 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-semibold transition-all disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save Profile'}
              </button>
            </div>
            {form.bio && (
              <p className="mt-3 text-sm text-gray-600 max-w-2xl leading-relaxed">{form.bio}</p>
            )}
          </div>
        </div>

        {/* ── Tab bar + content ───────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-gray-100 px-6 gap-1 pt-2 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab}
                id={`tab-${tab.toLowerCase()}`}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap
                  ${activeTab === tab
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                    : 'text-gray-500 hover:text-gray-700'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8">

            {/* ── Personal ─────────────────────────────── */}
            {activeTab === 'Personal' && (
              <div className="space-y-5 max-w-2xl">
                <SectionTitle>Basic Information</SectionTitle>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Full Name">
                    <input name="name" value={form.name} onChange={handleBasicChange}
                      placeholder="John Doe" className="input-field" />
                  </Field>
                  <Field label="Email">
                    <input name="email" value={form.email} onChange={handleBasicChange}
                      placeholder="you@example.com" className="input-field" />
                  </Field>
                  <Field label="Phone">
                    <input name="phone" value={form.phone} onChange={handleBasicChange}
                      placeholder="+91 9876543210" className="input-field" />
                  </Field>
                  <Field label="Location">
                    <input name="location" value={form.location} onChange={handleBasicChange}
                      placeholder="City, Country" className="input-field" />
                  </Field>
                </div>
                <Field label="Bio / Summary">
                  <textarea name="bio" value={form.bio} onChange={handleBasicChange}
                    rows={4} placeholder="Write a short bio about yourself…"
                    className="input-field resize-none" />
                </Field>
              </div>
            )}

            {/* ── Education ────────────────────────────── */}
            {activeTab === 'Education' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionTitle>Education</SectionTitle>
                  <button
                    id="add-education-btn"
                    onClick={addEducation}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                  >
                    <span className="text-lg leading-none">+</span> Add Entry
                  </button>
                </div>

                {form.education.length === 0 ? (
                  <EmptyState icon="🎓" label="No education entries yet." />
                ) : (
                  form.education.map((ed, i) => (
                    <div key={i} className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50 relative group">
                      <button
                        onClick={() => removeEducation(i)}
                        className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors text-lg leading-none"
                        title="Remove"
                      >×</button>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Degree / Qualification">
                          <input value={ed.degree} onChange={(e) => updateEducation(i, 'degree', e.target.value)}
                            placeholder="B.Tech Computer Science" className="input-field" />
                        </Field>
                        <Field label="Institution">
                          <input value={ed.institution} onChange={(e) => updateEducation(i, 'institution', e.target.value)}
                            placeholder="MIT, IIT Delhi…" className="input-field" />
                        </Field>
                        <Field label="Start Year">
                          <input value={ed.startYear} onChange={(e) => updateEducation(i, 'startYear', e.target.value)}
                            placeholder="2018" className="input-field" />
                        </Field>
                        <Field label="End Year">
                          <input value={ed.endYear} onChange={(e) => updateEducation(i, 'endYear', e.target.value)}
                            placeholder="2022 or Present" className="input-field" />
                        </Field>
                        <Field label="Grade / CGPA">
                          <input value={ed.grade} onChange={(e) => updateEducation(i, 'grade', e.target.value)}
                            placeholder="8.5 CGPA / 85%" className="input-field" />
                        </Field>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ── Experience ───────────────────────────── */}
            {activeTab === 'Experience' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionTitle>Work Experience</SectionTitle>
                  <button
                    id="add-experience-btn"
                    onClick={addExperience}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                  >
                    <span className="text-lg leading-none">+</span> Add Entry
                  </button>
                </div>

                {form.experience.length === 0 ? (
                  <EmptyState icon="💼" label="No experience entries yet." />
                ) : (
                  form.experience.map((ex, i) => (
                    <div key={i} className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50 relative">
                      <button
                        onClick={() => removeExperience(i)}
                        className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors text-lg leading-none"
                        title="Remove"
                      >×</button>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Job Title">
                          <input value={ex.title} onChange={(e) => updateExperience(i, 'title', e.target.value)}
                            placeholder="Software Engineer" className="input-field" />
                        </Field>
                        <Field label="Company">
                          <input value={ex.company} onChange={(e) => updateExperience(i, 'company', e.target.value)}
                            placeholder="Google, Infosys…" className="input-field" />
                        </Field>
                        <Field label="Start Date">
                          <input type="month" value={ex.startDate} onChange={(e) => updateExperience(i, 'startDate', e.target.value)}
                            className="input-field" />
                        </Field>
                        <Field label="End Date">
                          <input type="month" value={ex.endDate} onChange={(e) => updateExperience(i, 'endDate', e.target.value)}
                            className="input-field" placeholder="Leave blank if current" />
                        </Field>
                      </div>
                      <Field label="Description">
                        <textarea value={ex.description} onChange={(e) => updateExperience(i, 'description', e.target.value)}
                          rows={3} placeholder="Briefly describe your role and achievements…"
                          className="input-field resize-none" />
                      </Field>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ── Skills ───────────────────────────────── */}
            {activeTab === 'Skills' && (
              <div className="space-y-5 max-w-2xl">
                <SectionTitle>Skills</SectionTitle>
                <div className="flex gap-2">
                  <input
                    id="skill-input"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                    placeholder="Type a skill and press Enter or Add…"
                    className="input-field flex-1"
                  />
                  <button
                    id="add-skill-btn"
                    onClick={addSkill}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                  >
                    Add
                  </button>
                </div>

                {form.skills.length === 0 ? (
                  <EmptyState icon="🛠️" label="No skills added yet." />
                ) : (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form.skills.map((s) => (
                      <span key={s}
                        className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-sm font-medium px-3 py-1.5 rounded-full border border-indigo-100"
                      >
                        {s}
                        <button onClick={() => removeSkill(s)}
                          className="text-indigo-400 hover:text-red-500 transition-colors leading-none ml-0.5">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Links ────────────────────────────────── */}
            {activeTab === 'Links' && (
              <div className="space-y-5 max-w-xl">
                <SectionTitle>Social &amp; Portfolio Links</SectionTitle>
                <Field label="LinkedIn">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔗</span>
                    <input name="linkedin" value={form.links.linkedin} onChange={handleLinkChange}
                      placeholder="https://linkedin.com/in/yourname"
                      className="input-field pl-8" />
                  </div>
                </Field>
                <Field label="GitHub">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🐙</span>
                    <input name="github" value={form.links.github} onChange={handleLinkChange}
                      placeholder="https://github.com/yourname"
                      className="input-field pl-8" />
                  </div>
                </Field>
                <Field label="Portfolio / Website">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🌐</span>
                    <input name="portfolio" value={form.links.portfolio} onChange={handleLinkChange}
                      placeholder="https://yoursite.com"
                      className="input-field pl-8" />
                  </div>
                </Field>
              </div>
            )}

          </div>

          {/* ── Footer save ─────────────────────────────── */}
          <div className="border-t border-gray-100 px-8 py-4 bg-gray-50/50 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-semibold transition-all disabled:opacity-50"
            >
              {saving ? 'Saving…' : '💾 Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Small helpers ────────────────────────────────────────
const SectionTitle = ({ children }) => (
  <h2 className="text-base font-semibold text-gray-800 mb-1">{children}</h2>
);

const Field = ({ label, children }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
    {children}
  </div>
);

const EmptyState = ({ icon, label }) => (
  <div className="text-center py-12 text-gray-400">
    <div className="text-4xl mb-3">{icon}</div>
    <p className="text-sm">{label}</p>
  </div>
);

export default UserProfile;
