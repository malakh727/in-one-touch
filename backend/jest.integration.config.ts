import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src/tests"],
  testMatch: ["**/*.integration.test.ts"],
  setupFiles: ["<rootDir>/src/tests/setup-integration.ts"],
};

export default config;
