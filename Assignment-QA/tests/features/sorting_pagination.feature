Feature: Sorting and Pagination

  Scenario: Navigate through device list pages
    Given User is logged into the dashboard
    When User navigates through device list pages
    Then Item counts per page should be correct
    And Sort order should remain stable