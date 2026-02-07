'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Target, Calendar, Scale, Ruler, Sparkles, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function ClientProfile({ profile, onSave }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState(profile || {
    name: user?.name || '',
    age: 30,
    gender: 'male',
    weight_kg: 75,
    height_cm: 175,
    experience: 'intermediate',
    goal: 'muscle_gain',
    injuries: [],
    sport: '',
    training_days: 4,
    session_duration: 60
  });

  // Update form data when profile loads
  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        ...profile,
        injuries: profile.injuries || []
      }));
    }
  }, [profile]);

  // Ensure injuries is always an array
  if (!formData.injuries) {
    setFormData(prev => ({ ...prev, injuries: [] }));
  }

  const [injuryInput, setInjuryInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('=== PROFILE FORM SUBMITTED ===');
    console.log('Form Data:', formData);
    onSave(formData);
    console.log('onSave callback called');
  };

  const addInjury = () => {
    if (injuryInput.trim()) {
      setFormData(prev => ({
        ...prev,
        injuries: [...prev.injuries, injuryInput.trim()]
      }));
      setInjuryInput('');
    }
  };

  const removeInjury = (index) => {
    setFormData(prev => ({
      ...prev,
      injuries: prev.injuries.filter((_, i) => i !== index)
    }));
  };

  const goals = [
    { value: 'muscle_gain', label: 'Muscle Gain', icon: '💪' },
    { value: 'fat_loss', label: 'Fat Loss', icon: '🔥' },
    { value: 'strength', label: 'Strength', icon: '🏋️' },
    { value: 'athletic', label: 'Athletic', icon: '⚡' },
    { value: 'calisthenics', label: 'Calisthenics', icon: '🤸' },
    { value: 'general', label: 'General Fitness', icon: '❤️' },
  ];

  const experiences = [
    { value: 'beginner', label: 'Beginner', desc: 'Less than 1 year' },
    { value: 'intermediate', label: 'Intermediate', desc: '1-3 years' },
    { value: 'advanced', label: 'Advanced', desc: '3+ years' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
      <div className="bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 p-4 sm:p-6">
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="p-2 sm:p-3 bg-blue-500/20 rounded-lg sm:rounded-xl">
            <User className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold">Client Profile</h2>
            <p className="text-gray-400 text-xs sm:text-sm">Set up your profile for personalized recommendations</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                placeholder="Your name"
                required
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                min="13" max="100" required
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
              >
                <option className="bg-black text-white" value="male">Male</option>
                <option className="bg-black text-white" value="female">Female</option>
                <option className="bg-black text-white" value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Sport (Optional)</label>
              <input
                type="text"
                value={formData.sport}
                onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                placeholder="e.g., Cricket"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 flex items-center gap-1 sm:gap-2">
                <Scale className="w-3 h-3 sm:w-4 sm:h-4" /> Weight (kg)
              </label>
              <input
                type="number"
                value={formData.weight_kg}
                onChange={(e) => setFormData({ ...formData, weight_kg: parseFloat(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                step="0.5" required
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 flex items-center gap-1 sm:gap-2">
                <Ruler className="w-3 h-3 sm:w-4 sm:h-4" /> Height (cm)
              </label>
              <input
                type="number"
                value={formData.height_cm}
                onChange={(e) => setFormData({ ...formData, height_cm: parseFloat(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 flex items-center gap-1 sm:gap-2">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4" /> Days/Week
              </label>
              <input
                type="number"
                value={formData.training_days}
                onChange={(e) => setFormData({ ...formData, training_days: parseInt(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                min="1" max="7"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">Session (min)</label>
              <input
                type="number"
                value={formData.session_duration}
                onChange={(e) => setFormData({ ...formData, session_duration: parseInt(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                min="20" max="180"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">Experience Level</label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {experiences.map((exp) => (
                <motion.button
                  key={exp.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, experience: exp.value })}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-2 sm:p-4 rounded-lg sm:rounded-xl border-2 transition-all text-left ${formData.experience === exp.value
                    ? 'border-blue-500 bg-blue-500/20'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                >
                  <div className="font-medium text-xs sm:text-base">{exp.label}</div>
                  <div className="text-[10px] sm:text-xs text-gray-400 hidden sm:block">{exp.desc}</div>
                </motion.button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3 flex items-center gap-1 sm:gap-2">
              <Target className="w-3 h-3 sm:w-4 sm:h-4" /> Primary Goal
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
              {goals.map((goal) => (
                <motion.button
                  key={goal.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, goal: goal.value })}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-2 sm:p-4 rounded-lg sm:rounded-xl border-2 transition-all text-left ${formData.goal === goal.value
                    ? 'border-blue-500 bg-blue-500/20'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                >
                  <div className="text-lg sm:text-2xl mb-0.5 sm:mb-1">{goal.icon}</div>
                  <div className="font-medium text-xs sm:text-base">{goal.label}</div>
                </motion.button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3 flex items-center gap-1 sm:gap-2">
              <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500" /> Injuries / Limitations
            </label>
            <div className="flex gap-2 mb-2 sm:mb-3">
              <input
                type="text"
                value={injuryInput}
                onChange={(e) => setInjuryInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInjury())}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:border-blue-500"
                placeholder="e.g., Lower back pain..."
              />
              <button type="button" onClick={addInjury} className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-sm sm:text-base">
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {formData.injuries?.map((injury, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="px-2 sm:px-3 py-1 sm:py-1.5 bg-yellow-500/20 text-yellow-400 rounded-full text-xs sm:text-sm flex items-center gap-1 sm:gap-2"
                >
                  {injury}
                  <button type="button" onClick={() => removeInjury(i)} className="hover:text-yellow-200">×</button>
                </motion.span>
              ))}
              {formData.injuries?.length === 0 && <span className="text-gray-500 text-xs sm:text-sm">No injuries listed</span>}
            </div>
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3 sm:py-4 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg sm:rounded-xl font-semibold flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            <Save className="w-4 h-4 sm:w-5 sm:h-5" />
            Save Profile
          </motion.button>
        </form>

        {profile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 sm:mt-6 p-3 sm:p-4 bg-green-500/10 border border-green-500/20 rounded-lg sm:rounded-xl"
          >
            <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
              <span className="font-medium text-green-500 text-sm sm:text-base">Profile Active</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-300">
              {profile.name} • {profile.age}y • {profile.experience} • Goal: {profile.goal}
              {profile.injuries?.length > 0 && ` • ⚠️ ${profile.injuries.length} injury/ies noted`}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
