import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src/tests"],
  testPathIgnorePatterns: ["\\.integration\\.test\\.ts$"],
};

export default config;
