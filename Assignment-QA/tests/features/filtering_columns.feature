Feature: Filtering and Column Visibility

  Scenario: Apply filters and toggle columns
    Given User is logged into the dashboard
    When User applies status filter for "Active" devices
    Then Only active devices should be visible
    When User toggles column visibility
    Then Layout should persist correctly