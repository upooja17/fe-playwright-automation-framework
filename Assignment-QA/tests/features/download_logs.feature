Feature: Download Logs

  Scenario: Download device logs
    Given User is logged into the dashboard
    When User clicks download logs for device "DVC-1234"
    Then The file should be downloaded to the download folder
    And User should get the name of the downloaded file