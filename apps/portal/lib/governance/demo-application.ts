export const DEMO_APPLICATION = {
  id: "APP-002",
  name: "PeopleAssist",
  department: "HR",
  purpose: "Provide employees with access to HR policies.",
  declaredClassification: "Confidential",
  aiInputClassification: "Internal" as const,
  employeeAuthentication: "Not verified",
  ownerVerification: "Not verified",
  requestedIntegrations: [
    "INT-001",
    "INT-002",
  ],
  commitSha: "2".repeat(40),
};
