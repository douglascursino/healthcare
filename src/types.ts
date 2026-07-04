export type BmiStatus = 'Underweight' | 'Healthy' | 'Overweight' | 'Obese';

export interface MeasurementRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  height: number; // in meters
  weight: number; // in kg
  age: number;
  bmi: number;
  status: BmiStatus;
  name?: string; // Nome do usuário
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export type ViewType = 'dashboard' | 'bmi-calculator' | 'settings';

