import { useState, useEffect } from 'react';
import { supabase, ClinicalObservation, Patient } from '../lib/supabase';
import { Plus, Activity, FlaskConical, Pill, Stethoscope, AlertCircle } from 'lucide-react';

interface ClinicalObservationsProps {
  patient: Patient;
}

const observationTypes = [
  { value: 'vital_signs', label: 'Vital Signs', icon: Activity },
  { value: 'lab_result', label: 'Lab Result', icon: FlaskConical },
  { value: 'medication', label: 'Medication', icon: Pill },
  { value: 'diagnosis', label: 'Diagnosis', icon: AlertCircle },
  { value: 'procedure', label: 'Procedure', icon: Stethoscope },
];

export function ClinicalObservations({ patient }: ClinicalObservationsProps) {
  const [observations, setObservations] = useState<ClinicalObservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    observation_type: '',
    description: '',
    value: '',
  });

  useEffect(() => {
    loadObservations();
  }, [patient.id]);

  const loadObservations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('clinical_observations')
      .select('*')
      .eq('patient_id', patient.id)
      .order('recorded_at', { ascending: false });

    if (!error && data) {
      setObservations(data);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.from('clinical_observations').insert([
      {
        patient_id: patient.id,
        observation_type: formData.observation_type,
        observation_data: {
          description: formData.description,
          value: formData.value,
        },
      },
    ]);

    if (!error) {
      setFormData({ observation_type: '', description: '', value: '' });
      setShowForm(false);
      loadObservations();
    }
  };

  const getObservationIcon = (type: string) => {
    const obsType = observationTypes.find((t) => t.value === type);
    const Icon = obsType?.icon || Activity;
    return <Icon className="w-5 h-5" />;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Clinical Observations</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Observation
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={formData.observation_type}
              onChange={(e) => setFormData({ ...formData, observation_type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select type</option>
              {observationTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              placeholder="e.g., Blood Pressure, Complete Blood Count"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Value/Details</label>
            <input
              type="text"
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              placeholder="e.g., 120/80 mmHg, WBC 7.5"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {loading ? (
          <div className="text-center text-gray-500 py-8">Loading observations...</div>
        ) : observations.length === 0 ? (
          <div className="text-center text-gray-500 py-8">No observations recorded yet</div>
        ) : (
          observations.map((obs) => (
            <div key={obs.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                  {getObservationIcon(obs.observation_type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-gray-900">
                      {observationTypes.find((t) => t.value === obs.observation_type)?.label ||
                        obs.observation_type}
                    </h4>
                    <span className="text-xs text-gray-500">
                      {new Date(obs.recorded_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{obs.observation_data.description}</p>
                  <p className="text-sm text-gray-900 font-medium mt-1">
                    {obs.observation_data.value}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
