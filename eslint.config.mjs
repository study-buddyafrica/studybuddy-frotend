import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/app/(auth)/**", "src/app/onboarding/**"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Ignore legacy CRA subtrees not yet migrated to TypeScript
    "src/pages/**",
    "src/legacy-pages/**",
    "src/components/admin/**",
    "src/components/auth/**",
    "src/components/common/**",
    "src/components/constants/**",
    "src/components/dashboards/**",
    "src/components/layout/**",
    "src/components/layouts/**",
    "src/components/onboarding/**",
    "src/components/parents/**",
    "src/components/payments/**",
    "src/components/students/**",
    "src/components/teachers/**",
    "src/components/ParentDashboard.js",
    "src/components/RoleSelection.js",
    "src/components/StudentDashboard.jsx",
    "src/components/TeacherDashboard.js",
    "src/App.js",
    "src/App.test.js",
    "src/index.js",
    "src/reportWebVitals.js",
    "src/setupTests.js",
    "src/hooks/**",
    "src/utils/**",
    "src/services/apiService.jsx",
    "src/services/authService.js",
    "src/services/conferencingService.js",
    "src/services/onboardingService.js",
  ]),
]);

export default eslintConfig;
