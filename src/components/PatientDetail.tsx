import { useState } from 'react';
import { Patient } from '../lib/supabase';
import { ClinicalObservations } from './ClinicalObservations';
import { DischargeSummaryGenerator } from './DischargeSummaryGenerator';
import { ClinicalInsights } from './ClinicalInsights';
import { User, Calendar, Stethoscope } from 'lucide-react';

interface PatientDetailProps {
  patient: Patient;
}

export function PatientDetail({ patient }: PatientDetailProps) {
  const [activeTab, setActiveTab] = useState<'observations' | 'summary' | 'insights'>('observations');

  const age = Math.floor(
    (new Date().getTime() - new Date(patient.date_of_birth).getTime()) / 31557600000
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6">
        <div className="flex items-start gap-4">
          <div className="bg-white bg-opacity-20 p-3 rounded-lg">
            <User className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-2">
              {patient.first_name} {patient.last_name}
            </h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-blue-100">MRN</p>
                <p className="font-semibold">{patient.mrn}</p>
              </div>
              <div>
                <p className="text-blue-100">Age / Gender</p>
                <p className="font-semibold">
                  {age} / {patient.gender}
                </p>
              </div>
              <div>
                <p className="text-blue-100">Admission Date</p>
                <p className="font-semibold">
                  {new Date(patient.admission_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-blue-100">Attending Physician</p>
                <p className="font-semibold">{patient.attending_physician}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 bg-white">
        <div className="flex gap-1 px-6">
          <button
            onClick={() => setActiveTab('observations')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'observations'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4" />
              Clinical Observations
            </div>
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'summary'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Discharge Summary
            </div>
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'insights'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Clinical Insights
            </div>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
        {activeTab === 'observations' && <ClinicalObservations patient={patient} />}
        {activeTab === 'summary' && <DischargeSummaryGenerator patient={patient} />}
        {activeTab === 'insights' && <ClinicalInsights patient={patient} />}
      </div>
    </div>
  );
}
