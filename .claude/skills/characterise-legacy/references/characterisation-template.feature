@ai-generated @characterisation @legacy
Feature: As-is behaviour of legacy <screen or module name>
  # AI-generated draft · Agent: Legacy code analyser (`characterise-legacy`) · Created: <YYYY-MM-DD>
  # Reviewed by: not yet reviewed

  # AS-IS CHARACTERISATION ONLY — DO NOT BUILD UI DIRECTLY FROM THIS FILE.
  # Captures what the legacy code actually does today (including @defect-candidate
  # bugs and @obsolete-candidate dead paths) before legacy triage (triage-legacy)
  # queries them with a person and the story writer writes target BDD in
  # feature.feature / story.feature.

  Rule: <group of current legacy behaviours>

    @LR-1
    Scenario: <what the legacy system currently allows or enforces>
      Given <context>
      When <action in domain terms, not button/grid names>
      Then <current outcome in the legacy code>

    @LD-1 @defect-candidate
    Scenario: [DEFECT CANDIDATE] <what the legacy code currently does that looks wrong or unsafe>
      Given <context>
      When <action>
      Then <actual current buggy/quirky outcome observed in code>

    @LO-1 @obsolete-candidate
    Scenario: [OBSOLETE CANDIDATE] <legacy path that may no longer be needed>
      Given <context>
      When <action>
      Then <current outcome>
