@ai-generated @<story-id> @<public|staff> @<clinical>
Feature: <the capability, as a short sentence>
  # AI-generated draft · Agent: Story writer (`write-story`) · Created: <YYYY-MM-DD>
  # Reviewed by: not yet reviewed

  As a <named user, such as "school immunisation nurse">
  I need to <goal>
  So that <reason>

  Background:
    Given <setup every scenario shares>

  Rule: <a business rule>

    @automated
    Scenario: <short, unique name for the happy path>
      Given <context>
      When <what the user does, in terms of intent>
      Then <what changes, or what the user is told, as a meaning not wording>

    @automated
    Scenario: <each validation rule, and what the user learns>
      When <...>
      Then <...>

    @automated @clinical-safety
    Scenario: <wrong patient, ambiguous date or dose, duplicate, silent failure>
      Given <...>
      Then <...>

    @automated @welsh
    Scenario: <a Welsh-language scenario wherever users see text>
      Given I use the service in Welsh
      Then <...>

    @automated @a11y
    Scenario: <an accessibility outcome the user experiences>
      Then <I can complete it using only a keyboard>

    @manual
    Scenario: <needs a person>
      Then <...>
