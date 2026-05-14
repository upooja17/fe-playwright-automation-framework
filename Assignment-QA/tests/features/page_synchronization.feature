Feature: Page Synchronization

  Scenario: Handle page synchronization with delays
    Given User opens the login page with synchronization
    When User enters credentials with intentional delays
    And User clicks login with synchronization
    Then Dashboard should load with proper synchronization