import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Patient {
  id: string;
  user_id: string;
  mrn: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  admission_date: string;
  discharge_date: string | null;
  attending_physician: string;
  created_at: string;
  updated_at: string;
}

export interface ClinicalObservation {
  id: string;
  patient_id: string;
  observation_type: string;
  observation_data: Record<string, any>;
  recorded_at: string;
  created_at: string;
}

export interface DischargeSummary {
  id: string;
  patient_id: string;
  chief_complaint: string;
  hospital_course: string;
  discharge_diagnosis: string;
  discharge_medications: string;
  follow_up_instructions: string;
  discharge_condition: string;
  summary_data: Record<string, any>;
  created_at: string;
  updated_at: string;
}
