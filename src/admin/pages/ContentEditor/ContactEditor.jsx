import React from 'react';
import { Save, Plus, Trash2, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';

const ContactEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const personalInfo = data?.personalInfo || {};
  const socials = data?.socials || [];
  const contactSection = data?.sections?.contact || { visible: true };

  const handlePersonalChange = (field, val) => {
    updateData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: val
      }
    }));
  };

  const handleSocialChange = (index, field, val) => {
    updateData((prev) => {
      const next = [...(prev.socials || [])];
      next[index] = { ...next[index], [field]: val };
      return { ...prev, socials: next };
    });
  };

  const addSocialLink = () => {
    updateData((prev) => ({
      ...prev,
      socials: [
        ...(prev.socials || []),
        { name: 'Platform', url: 'https://' }
      ]
    }));
  };

  const removeSocialLink = (index) => {
    updateData((prev) => {
      const next = [...(prev.socials || [])];
      next.splice(index, 1);
      return { ...prev, socials: next };
    });
  };

  const toggleVisibility = () => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        contact: {
          ...prev.sections?.contact,
          visible: !prev.sections?.contact?.visible
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Communication &amp; Social Links</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            CONTACT &amp; SOCIAL CHANNELS
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 ${
              contactSection.visible !== false
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-white/5 border-white/10 text-white/40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${contactSection.visible !== false ? 'bg-green-400' : 'bg-white/30'}`} />
            <span>{contactSection.visible !== false ? 'Section Visible' : 'Section Hidden'}</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Contact Info */}
        <div className="lg:col-span-6 glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
          <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
            COMMUNICATION DETAILS
          </h3>

          <div>
            <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="email"
                value={personalInfo.email || ''}
                onChange={(e) => handlePersonalChange('email', e.target.value)}
                placeholder="your.email@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
              Phone / WhatsApp
            </label>
            <div className="relative">
              <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={personalInfo.phone || ''}
                onChange={(e) => handlePersonalChange('phone', e.target.value)}
                placeholder="+91 ..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
              Location / City
            </label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={personalInfo.location || ''}
                onChange={(e) => handlePersonalChange('location', e.target.value)}
                placeholder="Bengaluru, India"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>
        </div>

        {/* Social Links Manager */}
        <div className="lg:col-span-6 glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="font-bebas text-xl text-white tracking-wide">
              SOCIAL MEDIA CHANNELS
            </h3>

            <button
              type="button"
              onClick={addSocialLink}
              className="px-3 py-1.5 rounded-lg bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 hover:bg-[#FF7A00] hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus size={14} />
              <span>Add Link</span>
            </button>
          </div>

          <div className="space-y-3">
            {socials.map((s, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2">
                <input
                  type="text"
                  value={s.name}
                  onChange={(e) => handleSocialChange(idx, 'name', e.target.value)}
                  placeholder="Platform"
                  className="w-32 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-white text-xs font-semibold focus:outline-none focus:border-[#FF7A00]"
                />
                <input
                  type="url"
                  value={s.url}
                  onChange={(e) => handleSocialChange(idx, 'url', e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF7A00]"
                />
                <button
                  type="button"
                  onClick={() => removeSocialLink(idx)}
                  className="p-2 text-white/40 hover:text-red-400 transition-colors"
                  title="Remove Link"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactEditor;
