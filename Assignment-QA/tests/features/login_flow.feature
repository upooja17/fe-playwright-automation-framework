Feature: Login Flow


  Scenario Outline: Login with valid credentials
    Given User opens the login page
    When User enters valid email "<email>" and password "<password>"
    And User clicks the login button
    Then User should be redirected to the dashboard page

    Examples:
      | email           | password    |
      | admin@smart.com | password123 |

  Scenario Outline: Login with invalid credentials
    Given User opens the login page
    When User enters invalid email "<email>" and password "<password>"
    And User clicks the login button
    Then User should see error message "<errorMessage>"

    Examples:
      | email             | password    | errorMessage        |
      | wrong@email.com   | wrongpass   | Invalid Credentials |
      | admin@smart.com   | wrongpass   | Invalid Credentials |
      | wrong@email.com   | password123 | Invalid Credentials |