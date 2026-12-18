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
