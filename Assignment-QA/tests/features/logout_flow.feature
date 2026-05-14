Feature: Logout Flow

  Scenario: User logout from dashboard
    Given User is logged into the dashboard
    When User performs logout
    Then User should be redirected to login page
    And User session should be cleared