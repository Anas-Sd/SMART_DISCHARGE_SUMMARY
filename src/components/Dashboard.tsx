import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Patient } from '../lib/supabase';
import { PatientList } from './PatientList';
import { PatientDetail } from './PatientDetail';
import { NewPatientForm } from './NewPatientForm';
import { Activity, LogOut } from 'lucide-react';

export function Dashboard() {
  const { signOut, user } = useAuth();
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showNewPatientForm, setShowNewPatientForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNewPatientSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Smart Discharge Summary Generator
              </h1>
              <p className="text-sm text-gray-600">
                Interactive Clinical Insights & Documentation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-600">Signed in as</p>
              <p className="text-sm font-medium text-gray-900">{user?.email}</p>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <PatientList
          key={refreshKey}
          onSelectPatient={setSelectedPatient}
          onNewPatient={() => setShowNewPatientForm(true)}
          selectedPatientId={selectedPatient?.id || null}
        />

        <div className="flex-1 flex items-center justify-center">
          {selectedPatient ? (
            <PatientDetail patient={selectedPatient} />
          ) : (
            <div className="text-center">
              <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                <Activity className="w-12 h-12 text-gray-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                No Patient Selected
              </h2>
              <p className="text-gray-600 mb-6">
                Select a patient from the list or add a new patient to begin
              </p>
              <button
                onClick={() => setShowNewPatientForm(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add New Patient
              </button>
            </div>
          )}
        </div>
      </div>

      {showNewPatientForm && (
        <NewPatientForm
          onClose={() => setShowNewPatientForm(false)}
          onSuccess={handleNewPatientSuccess}
        />
      )}
    </div>
  );
}
