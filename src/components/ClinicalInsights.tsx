import { useState, useEffect } from 'react';
import { supabase, Patient, ClinicalObservation } from '../lib/supabase';
import { BarChart3, TrendingUp, Clock, AlertTriangle } from 'lucide-react';

interface ClinicalInsightsProps {
  patient: Patient;
}

export function ClinicalInsights({ patient }: ClinicalInsightsProps) {
  const [observations, setObservations] = useState<ClinicalObservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, [patient.id]);

  const loadInsights = async () => {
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

  const calculateStats = () => {
    const typeCount: Record<string, number> = {};
    observations.forEach((obs) => {
      typeCount[obs.observation_type] = (typeCount[obs.observation_type] || 0) + 1;
    });

    const admissionDate = new Date(patient.admission_date);
    const currentDate = patient.discharge_date ? new Date(patient.discharge_date) : new Date();
    const lengthOfStay = Math.ceil(
      (currentDate.getTime() - admissionDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      typeCount,
      lengthOfStay,
      totalObservations: observations.length,
      recentObservations: observations.slice(0, 5),
    };
  };

  if (loading) {
    return <div className="text-center text-gray-500 py-8">Loading insights...</div>;
  }

  const stats = calculateStats();
  const age = Math.floor(
    (new Date().getTime() - new Date(patient.date_of_birth).getTime()) / 31557600000
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-cyan-100 text-cyan-600 p-2 rounded-lg">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Clinical Insights</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-blue-600 mb-2">
              <Clock className="w-5 h-5" />
              <span className="text-sm font-medium">Length of Stay</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.lengthOfStay}</p>
            <p className="text-sm text-gray-600">days</p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-green-600 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm font-medium">Total Observations</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalObservations}</p>
            <p className="text-sm text-gray-600">recorded</p>
          </div>

          <div className="bg-amber-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-amber-600 mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm font-medium">Patient Age</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{age}</p>
            <p className="text-sm text-gray-600">years</p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-purple-600 mb-2">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm font-medium">Data Types</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {Object.keys(stats.typeCount).length}
            </p>
            <p className="text-sm text-gray-600">categories</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-base font-semibold text-gray-900 mb-4">
          Observation Distribution
        </h4>
        <div className="space-y-3">
          {Object.entries(stats.typeCount).map(([type, count]) => {
            const percentage = (count / stats.totalObservations) * 100;
            return (
              <div key={type}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {type.replace(/_/g, ' ')}
                  </span>
                  <span className="text-sm text-gray-600">
                    {count} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {stats.recentObservations.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="text-base font-semibold text-gray-900 mb-4">Recent Activity</h4>
          <div className="space-y-3">
            {stats.recentObservations.map((obs) => (
              <div
                key={obs.id}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {obs.observation_type.replace(/_/g, ' ')}
                    </span>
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
            ))}
          </div>
        </div>
      )}

      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-200 p-6">
        <h4 className="text-base font-semibold text-gray-900 mb-3">Smart Recommendations</h4>
        <ul className="space-y-2">
          {stats.lengthOfStay > 7 && (
            <li className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-blue-600 mt-0.5">•</span>
              <span>Extended length of stay - consider discharge planning optimization</span>
            </li>
          )}
          {stats.typeCount.diagnosis && stats.typeCount.diagnosis > 0 && (
            <li className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-blue-600 mt-0.5">•</span>
              <span>
                {stats.typeCount.diagnosis} diagnosis recorded - ensure all are reflected in discharge
                summary
              </span>
            </li>
          )}
          {stats.typeCount.medication && stats.typeCount.medication > 0 && (
            <li className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-blue-600 mt-0.5">•</span>
              <span>
                {stats.typeCount.medication} medication entries - verify discharge prescription list is
                complete
              </span>
            </li>
          )}
          {stats.totalObservations < 5 && (
            <li className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-amber-600 mt-0.5">•</span>
              <span>Limited clinical documentation - consider adding more observations</span>
            </li>
          )}
          {stats.totalObservations >= 10 && (
            <li className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-green-600 mt-0.5">•</span>
              <span>Comprehensive documentation recorded - ready for discharge summary generation</span>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
