Feature: Device Search and Validation

  Scenario Outline: Search for specific device and validate details
    Given User is logged into the dashboard
    When User searches for device ID "<deviceId>"
    Then Only the device row should be visible
    And The device status should be "<expectedStatus>"
    And The device should have a timestamp present

    Examples:
      | deviceId | expectedStatus |
      | DVC-1234 | Active         |
      | DVC-5678 | Offline        |