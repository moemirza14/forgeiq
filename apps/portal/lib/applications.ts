export type Department =
  | "HR"
  | "Finance"
  | "Legal"
  | "Operations"
  | "Investment";

export type RiskLevel =
  | "unassessed"
  | "low"
  | "medium"
  | "prohibited";

export type ApplicationStatus =
  | "draft"
  | "submitted"
  | "assessing"
  | "eligible"
  | "in_review"
  | "approved"
  | "blocked"
  | "deployed";

export type Application = {
  id: string;
  name: string;
  description: string;
  department: Department;
  owner: string;
  risk: RiskLevel;
  status: ApplicationStatus;
  dataClassification: string;
  framework: string;
  repository?: string;
};

export const applications: Application[] = [
  {
    id: "APP-001",
    name: "Expense Calculator",
    description:
      "Calculate departmental expenses without accessing sensitive corporate systems.",
    department: "Finance",
    owner: "James Wilson",
    risk: "low",
    status: "eligible",
    dataClassification: "Internal",
    framework: "Next.js",
  },
  {
    id: "APP-002",
    name: "PeopleAssist",
    description:
      "Employee onboarding and HR policy assistant using approved corporate information.",
    department: "HR",
    owner: "Sarah Chen",
    risk: "medium",
    status: "in_review",
    dataClassification: "Confidential",
    framework: "Next.js",
  },
  {
    id: "APP-003",
    name: "Trading Assistant",
    description:
      "Application requesting write access to production trading systems.",
    department: "Investment",
    owner: "David Morgan",
    risk: "prohibited",
    status: "blocked",
    dataClassification: "Restricted",
    framework: "Next.js",
  },
];
