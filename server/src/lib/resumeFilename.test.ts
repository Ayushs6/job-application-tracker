import { test } from "node:test";
import assert from "node:assert/strict";
import {
  generateResumeFileName,
  sanitizeComponent,
  toIsoDate,
} from "./resumeFilename.ts";

test("spec example: OpenAI + Forward Deployed Engineer + 2026-06-13", () => {
  assert.equal(
    generateResumeFileName("OpenAI", "Forward Deployed Engineer", "2026-06-13"),
    "Resume_OpenAI_Forward_Deployed_Engineer_2026-06-13.pdf",
  );
});

test("replaces spaces with underscores", () => {
  assert.equal(sanitizeComponent("Forward Deployed Engineer"), "Forward_Deployed_Engineer");
});

test("strips special characters", () => {
  assert.equal(sanitizeComponent("AT&T, Inc."), "AT_T_Inc");
  assert.equal(sanitizeComponent("C++ Shop!"), "C_Shop");
});

test("collapses repeated separators and trims edges", () => {
  assert.equal(sanitizeComponent("  Hello   ---  World  "), "Hello_World");
  assert.equal(sanitizeComponent("__lead__"), "lead");
});

test("handles the slash-style profile categories", () => {
  assert.equal(
    sanitizeComponent("Research Engineer / Research Scientist"),
    "Research_Engineer_Research_Scientist",
  );
});

test("strips diacritics", () => {
  assert.equal(sanitizeComponent("Beyoncé Café"), "Beyonce_Cafe");
});

test("empty components fall back to placeholders", () => {
  assert.equal(
    generateResumeFileName("", "", "2026-01-02"),
    "Resume_Company_Role_2026-01-02.pdf",
  );
});

test("toIsoDate accepts Date objects", () => {
  assert.equal(toIsoDate(new Date(2026, 5, 13)), "2026-06-13");
});

test("toIsoDate takes the date part of an ISO datetime", () => {
  assert.equal(toIsoDate("2026-06-13T09:30:00.000Z"), "2026-06-13");
});

test("toIsoDate throws on garbage", () => {
  assert.throws(() => toIsoDate("not-a-date"));
});

test("deterministic: same inputs -> same output", () => {
  const a = generateResumeFileName("Acme Corp", "ML Engineer", "2026-03-04");
  const b = generateResumeFileName("Acme Corp", "ML Engineer", "2026-03-04");
  assert.equal(a, b);
  assert.equal(a, "Resume_Acme_Corp_ML_Engineer_2026-03-04.pdf");
});
