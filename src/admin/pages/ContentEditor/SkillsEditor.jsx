import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit2, ArrowUp, ArrowDown, Sparkles, Check } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';

const AVAILABLE_ICONS = [
  'Layout', 'Palette', 'Image', 'Figma', 'PenTool', 'Film', 'Video', 'Sliders', 'Sparkles', 'Box', 'Cpu'
];

const SkillsEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const skills = data?.skills || [];
  const skillsSection = data?.sections?.skills || { visible: true };

  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [isRenamingCategory, setIsRenamingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const currentCategory = skills[activeCategoryIdx] || skills[0] || { category: 'Design', items: [] };

  const handleSkillChange = (itemIdx, field, val) => {
    updateData((prev) => {
      const nextSkills = JSON.parse(JSON.stringify(prev.skills || []));
      if (!nextSkills[activeCategoryIdx]) return prev;
      nextSkills[activeCategoryIdx].items[itemIdx][field] =
        field === 'percentage' ? parseInt(val, 10) || 0 : val;
      return { ...prev, skills: nextSkills };
    });
  };

  const addSkillToCategory = () => {
    updateData((prev) => {
      const nextSkills = JSON.parse(JSON.stringify(prev.skills || []));
      if (!nextSkills[activeCategoryIdx]) return prev;
      nextSkills[activeCategoryIdx].items.push({
        name: 'New Skill',
        percentage: 85,
        icon: 'Sparkles'
      });
      return { ...prev, skills: nextSkills };
    });
  };

  const removeSkillFromCategory = (itemIdx) => {
    updateData((prev) => {
      const nextSkills = JSON.parse(JSON.stringify(prev.skills || []));
      if (!nextSkills[activeCategoryIdx]) return prev;
      nextSkills[activeCategoryIdx].items.splice(itemIdx, 1);
      return { ...prev, skills: nextSkills };
    });
  };

  const addCategory = () => {
    if (!newCatName.trim()) return;
    updateData((prev) => ({
      ...prev,
      skills: [
        ...(prev.skills || []),
        {
          category: newCatName.trim(),
          items: [{ name: 'Example Tool', percentage: 80, icon: 'Layout' }]
        }
      ]
    }));
    setActiveCategoryIdx(skills.length);
    setNewCatName('');
  };

  const deleteCategory = (catIdx) => {
    if (skills.length <= 1) {
      alert('You must have at least one skill category');
      return;
    }
    updateData((prev) => {
      const next = [...(prev.skills || [])];
      next.splice(catIdx, 1);
      return { ...prev, skills: next };
    });
    setActiveCategoryIdx(0);
  };

  const renameCategory = () => {
    if (!editingCategoryName.trim()) return;
    updateData((prev) => {
      const next = JSON.parse(JSON.stringify(prev.skills || []));
      if (next[activeCategoryIdx]) {
        next[activeCategoryIdx].category = editingCategoryName.trim();
      }
      return { ...prev, skills: next };
    });
    setIsRenamingCategory(false);
  };

  const toggleVisibility = () => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        skills: {
          ...prev.sections?.skills,
          visible: !prev.sections?.skills?.visible
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Toolkit & Expertise</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            SKILLS &amp; TECHNOLOGIES
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 ${
              skillsSection.visible !== false
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-white/5 border-white/10 text-white/40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${skillsSection.visible !== false ? 'bg-green-400' : 'bg-white/30'}`} />
            <span>{skillsSection.visible !== false ? 'Section Visible' : 'Section Hidden'}</span>
          </button>

          <button
            type="button"
            onClick={() => saveDraft()}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-sm tracking-wider hover:bg-[#FF8A1F] transition-all flex items-center gap-2 shadow-orange-glow disabled:opacity-50"
          >
            <Save size={15} />
            <span>{isSaving ? 'SAVING...' : 'SAVE CHANGES'}</span>
          </button>
        </div>
      </div>

      {/* Categories Tabs & Add Button */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        {skills.map((cat, idx) => (
          <button
            key={cat.category + idx}
            type="button"
            onClick={() => {
              setActiveCategoryIdx(idx);
              setIsRenamingCategory(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition-all flex items-center gap-2 ${
              activeCategoryIdx === idx
                ? 'bg-[#FF7A00] text-white shadow-orange-glow'
                : 'bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>{cat.category}</span>
            <span className="text-[10px] opacity-75 font-mono">({cat.items?.length || 0})</span>
          </button>
        ))}

        {/* Add Category Input */}
        <div className="flex items-center gap-1.5 ml-2">
          <input
            type="text"
            placeholder="New Category..."
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="w-36 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF7A00]"
          />
          <button
            type="button"
            onClick={addCategory}
            disabled={!newCatName.trim()}
            className="p-1.5 rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 hover:bg-[#FF7A00] hover:text-white transition-colors disabled:opacity-40"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Active Category Skills Panel */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
        {/* Category Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            {isRenamingCategory ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editingCategoryName}
                  onChange={(e) => setEditingCategoryName(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 border border-[#FF7A00] text-white font-bebas text-2xl focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={renameCategory}
                  className="p-2 rounded-xl bg-[#FF7A00] text-white"
                >
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <h3 className="font-bebas text-3xl text-white tracking-wide">
                  {currentCategory.category}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategoryName(currentCategory.category);
                    setIsRenamingCategory(true);
                  }}
                  className="p-1.5 rounded-lg text-white/40 hover:text-white transition-colors"
                  title="Rename Category"
                >
                  <Edit2 size={14} />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => deleteCategory(activeCategoryIdx)}
              className="px-3 py-2 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 size={14} />
              <span>Delete Category</span>
            </button>

            <button
              type="button"
              onClick={addSkillToCategory}
              className="px-4 py-2 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/40 text-[#FF7A00] hover:bg-[#FF7A00] hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Plus size={15} />
              <span>Add Skill Badge</span>
            </button>
          </div>
        </div>

        {/* Skills Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(currentCategory.items || []).map((skill, itemIdx) => (
            <div
              key={itemIdx}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/15 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase text-white/40">
                  Skill #{itemIdx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeSkillFromCategory(itemIdx)}
                  className="p-1 text-white/40 hover:text-red-400 transition-colors"
                  title="Delete skill"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-white/60 block mb-1">
                  Skill Name
                </label>
                <input
                  type="text"
                  value={skill.name}
                  onChange={(e) => handleSkillChange(itemIdx, 'name', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-semibold focus:outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/60 block mb-1">
                    Proficiency %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={skill.percentage}
                    onChange={(e) => handleSkillChange(itemIdx, 'percentage', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/60 block mb-1">
                    Icon Symbol
                  </label>
                  <select
                    value={skill.icon || 'Sparkles'}
                    onChange={(e) => handleSkillChange(itemIdx, 'icon', e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#1A1A1A] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SkillsEditor;
