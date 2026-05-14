Feature: Cross-browser and Mobile Testing

  Scenario: Test across different browsers
    Given User tests login flow in Chromium browser
    When User tests login flow in Firefox browser
    And User tests login flow in WebKit browser
    Then All browsers should work correctly

  Scenario: Test mobile viewport
    Given User sets mobile viewport
    When User performs login and navigation
    Then Mobile layout should be responsive

    