Feature: Concurrent Sessions and Race Conditions

  Scenario: Handle concurrent operations
    Given Multiple users are accessing the dashboard
    When Concurrent edits are performed on the same device
    Then System should handle conflicts appropriately
    And Data integrity should be maintained
