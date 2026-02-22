import { useState, useEffect } from 'react';
import { supabase, DischargeSummary, Patient, ClinicalObservation } from '../lib/supabase';
import { FileText, Sparkles, Save, Eye } from 'lucide-react';

interface DischargeSummaryGeneratorProps {
  patient: Patient;
}

export function DischargeSummaryGenerator({ patient }: DischargeSummaryGeneratorProps) {
  const [summary, setSummary] = useState<DischargeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [formData, setFormData] = useState({
    chief_complaint: '',
    hospital_course: '',
    discharge_diagnosis: '',
    discharge_medications: '',
    follow_up_instructions: '',
    discharge_condition: '',
  });

  useEffect(() => {
    loadSummary();
  }, [patient.id]);

  const loadSummary = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('discharge_summaries')
      .select('*')
      .eq('patient_id', patient.id)
      .maybeSingle();

    if (data) {
      setSummary(data);
      setFormData({
        chief_complaint: data.chief_complaint,
        hospital_course: data.hospital_course,
        discharge_diagnosis: data.discharge_diagnosis,
        discharge_medications: data.discharge_medications,
        follow_up_instructions: data.follow_up_instructions,
        discharge_condition: data.discharge_condition,
      });
    }
    setLoading(false);
  };

  const generateSmartSummary = async () => {
    setGenerating(true);

    const { data: observations } = await supabase
      .from('clinical_observations')
      .select('*')
      .eq('patient_id', patient.id)
      .order('recorded_at', { ascending: false });

    const diagnoses = observations?.filter((o) => o.observation_type === 'diagnosis') || [];
    const medications = observations?.filter((o) => o.observation_type === 'medication') || [];
    const procedures = observations?.filter((o) => o.observation_type === 'procedure') || [];
    const vitals = observations?.filter((o) => o.observation_type === 'vital_signs') || [];
    const labs = observations?.filter((o) => o.observation_type === 'lab_result') || [];

    const age = Math.floor(
      (new Date().getTime() - new Date(patient.date_of_birth).getTime()) / 31557600000
    );

    const generatedSummary = {
      chief_complaint:
        diagnoses.length > 0
          ? diagnoses[0].observation_data.description
          : 'Chief complaint not documented',
      hospital_course: `${age}-year-old ${patient.gender.toLowerCase()} patient admitted on ${new Date(
        patient.admission_date
      ).toLocaleDateString()} under the care of Dr. ${patient.attending_physician}.\n\nDuring hospitalization, the patient underwent ${
        procedures.length
      } procedure(s) and received ${medications.length} medication(s). ${
        vitals.length > 0
          ? 'Vital signs were monitored regularly and remained stable.'
          : ''
      } ${
        labs.length > 0 ? `Laboratory studies including ${labs.length} tests were performed.` : ''
      }\n\nThe patient showed clinical improvement and is ready for discharge.`,
      discharge_diagnosis:
        diagnoses.map((d) => `- ${d.observation_data.description}: ${d.observation_data.value}`).join('\n') ||
        'No diagnoses documented',
      discharge_medications:
        medications
          .map((m) => `- ${m.observation_data.description}: ${m.observation_data.value}`)
          .join('\n') || 'No medications documented',
      follow_up_instructions: `1. Follow up with Dr. ${patient.attending_physician} within 7-14 days\n2. Monitor vital signs daily\n3. Take all medications as prescribed\n4. Return to emergency department if symptoms worsen\n5. Maintain activity restrictions as advised`,
      discharge_condition: 'Stable, improved from admission',
    };

    setFormData(generatedSummary);
    setGenerating(false);
  };

  const handleSave = async () => {
    setSaving(true);

    if (summary) {
      const { error } = await supabase
        .from('discharge_summaries')
        .update({ ...formData, updated_at: new Date().toISOString() })
        .eq('id', summary.id);

      if (!error) {
        loadSummary();
      }
    } else {
      const { error } = await supabase.from('discharge_summaries').insert([
        {
          ...formData,
          patient_id: patient.id,
        },
      ]);

      if (!error) {
        loadSummary();
      }
    }

    setSaving(false);
  };

  if (loading) {
    return <div className="text-center text-gray-500 py-8">Loading summary...</div>;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-green-100 text-green-600 p-2 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Discharge Summary</h3>
            <p className="text-sm text-gray-500">
              {summary ? 'Last updated ' + new Date(summary.updated_at).toLocaleString() : 'Not created yet'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={generateSmartSummary}
            disabled={generating}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating...' : 'Smart Generate'}
          </button>
          {(formData.chief_complaint || summary) && (
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              {showPreview ? 'Edit' : 'Preview'}
            </button>
          )}
        </div>
      </div>

      {showPreview ? (
        <div className="space-y-6 bg-gray-50 p-6 rounded-lg">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Discharge Summary</h2>
            <p className="text-gray-600 mt-2">
              {patient.first_name} {patient.last_name} - MRN: {patient.mrn}
            </p>
            <p className="text-sm text-gray-500">
              DOB: {new Date(patient.date_of_birth).toLocaleDateString()} | Attending: {patient.attending_physician}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Chief Complaint</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{formData.chief_complaint}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Hospital Course</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{formData.hospital_course}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Discharge Diagnosis</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{formData.discharge_diagnosis}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Discharge Medications</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{formData.discharge_medications}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Follow-up Instructions</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{formData.follow_up_instructions}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Discharge Condition</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{formData.discharge_condition}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Chief Complaint
            </label>
            <textarea
              value={formData.chief_complaint}
              onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={2}
              placeholder="Primary reason for admission"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hospital Course
            </label>
            <textarea
              value={formData.hospital_course}
              onChange={(e) => setFormData({ ...formData, hospital_course: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={6}
              placeholder="Summary of patient's hospital stay"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discharge Diagnosis
            </label>
            <textarea
              value={formData.discharge_diagnosis}
              onChange={(e) => setFormData({ ...formData, discharge_diagnosis: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Final diagnosis at discharge"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discharge Medications
            </label>
            <textarea
              value={formData.discharge_medications}
              onChange={(e) =>
                setFormData({ ...formData, discharge_medications: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              placeholder="Medications prescribed at discharge"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Follow-up Instructions
            </label>
            <textarea
              value={formData.follow_up_instructions}
              onChange={(e) =>
                setFormData({ ...formData, follow_up_instructions: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              placeholder="Follow-up care instructions"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discharge Condition
            </label>
            <input
              type="text"
              value={formData.discharge_condition}
              onChange={(e) => setFormData({ ...formData, discharge_condition: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Patient condition at discharge"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : summary ? 'Update Summary' : 'Save Summary'}
          </button>
        </div>
      )}
    </div>
  );
}
