/*
  # Smart Discharge Summary Generator - Database Schema

  ## Overview
  Creates the database structure for a medical discharge summary generator with clinical insights.

  ## New Tables
  
  ### `patients`
  Stores basic patient demographic and admission information
  - `id` (uuid, primary key) - Unique patient identifier
  - `user_id` (uuid, foreign key) - Links to auth.users
  - `mrn` (text) - Medical Record Number
  - `first_name` (text) - Patient first name
  - `last_name` (text) - Patient last name
  - `date_of_birth` (date) - Patient DOB
  - `gender` (text) - Patient gender
  - `admission_date` (timestamptz) - Date/time of admission
  - `discharge_date` (timestamptz) - Date/time of discharge
  - `attending_physician` (text) - Name of attending physician
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ### `clinical_observations`
  Stores clinical data points and observations during hospital stay
  - `id` (uuid, primary key) - Unique observation identifier
  - `patient_id` (uuid, foreign key) - Links to patients table
  - `observation_type` (text) - Type of observation (vital_signs, lab_result, diagnosis, medication, procedure, etc.)
  - `observation_data` (jsonb) - Flexible JSON storage for observation details
  - `recorded_at` (timestamptz) - When the observation was recorded
  - `created_at` (timestamptz) - Record creation timestamp

  ### `discharge_summaries`
  Stores generated discharge summaries
  - `id` (uuid, primary key) - Unique summary identifier
  - `patient_id` (uuid, foreign key) - Links to patients table
  - `chief_complaint` (text) - Primary reason for admission
  - `hospital_course` (text) - Summary of hospital stay
  - `discharge_diagnosis` (text) - Final diagnosis at discharge
  - `discharge_medications` (text) - Medications prescribed at discharge
  - `follow_up_instructions` (text) - Follow-up care instructions
  - `discharge_condition` (text) - Patient condition at discharge
  - `summary_data` (jsonb) - Additional structured data
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ## Security
  - Enable RLS on all tables
  - Users can only access their own patients and related data
  - Policies enforce data isolation per user
*/

-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  mrn text NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  date_of_birth date NOT NULL,
  gender text NOT NULL,
  admission_date timestamptz NOT NULL,
  discharge_date timestamptz,
  attending_physician text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create clinical_observations table
CREATE TABLE IF NOT EXISTS clinical_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  observation_type text NOT NULL,
  observation_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create discharge_summaries table
CREATE TABLE IF NOT EXISTS discharge_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  chief_complaint text NOT NULL,
  hospital_course text NOT NULL,
  discharge_diagnosis text NOT NULL,
  discharge_medications text NOT NULL,
  follow_up_instructions text NOT NULL,
  discharge_condition text NOT NULL,
  summary_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE discharge_summaries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for patients table
CREATE POLICY "Users can view own patients"
  ON patients FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own patients"
  ON patients FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own patients"
  ON patients FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own patients"
  ON patients FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for clinical_observations table
CREATE POLICY "Users can view observations for own patients"
  ON clinical_observations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = clinical_observations.patient_id
      AND patients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert observations for own patients"
  ON clinical_observations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = clinical_observations.patient_id
      AND patients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update observations for own patients"
  ON clinical_observations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = clinical_observations.patient_id
      AND patients.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = clinical_observations.patient_id
      AND patients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete observations for own patients"
  ON clinical_observations FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = clinical_observations.patient_id
      AND patients.user_id = auth.uid()
    )
  );

-- RLS Policies for discharge_summaries table
CREATE POLICY "Users can view summaries for own patients"
  ON discharge_summaries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = discharge_summaries.patient_id
      AND patients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert summaries for own patients"
  ON discharge_summaries FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = discharge_summaries.patient_id
      AND patients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update summaries for own patients"
  ON discharge_summaries FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = discharge_summaries.patient_id
      AND patients.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = discharge_summaries.patient_id
      AND patients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete summaries for own patients"
  ON discharge_summaries FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM patients
      WHERE patients.id = discharge_summaries.patient_id
      AND patients.user_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_clinical_observations_patient_id ON clinical_observations(patient_id);
CREATE INDEX IF NOT EXISTS idx_discharge_summaries_patient_id ON discharge_summaries(patient_id);