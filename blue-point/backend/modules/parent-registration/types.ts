export type Step1Body = {
  step: 1;
  full_name: string;
  phone: string;
  age_group: string;
  city_pincode: string;
};

export type Step2Body = {
  step: 2;
  child_contact: string;
  relation: string;
};

export type MedicationInput = {
  medicine_name: string;
  dosage?: string;
};

export type Step3Body = {
  step: 3;
  illnesses: string[];
  medications: MedicationInput[];
};

export type Step4Body = {
  step: 4;
  share_medicine_status: boolean;
  share_mood_checkin: boolean;
  share_location_sos: boolean;
  dpdp_consent: boolean;
};

export const ALLOWED_AGE_GROUPS = [
  "50-60 Years",
  "60-70 Years",
  "70-80 Years",
  "80+ Years",
] as const;

export const ALLOWED_RELATIONS = [
  "Son",
  "Daughter",
  "Wife",
  "Husband",
  "Brother",
  "Sister",
  "Grandchild",
  "Other",
] as const;
