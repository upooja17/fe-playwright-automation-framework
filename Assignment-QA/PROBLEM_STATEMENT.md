# SmartEnergy Portal UI Automation Assignment

## Overview
This assignment requires implementing a comprehensive UI automation test suite for the SmartEnergy Portal using Playwright and Cucumber BDD framework.

## Requirements

### Core Functionality to Test
1. **Login Flow**
   - Valid login with correct credentials
   - Invalid login with incorrect credentials
   - Error message validation

2. **Device Search & Validation**
   - Search functionality for device IDs
   - Row filtering and visibility
   - Device status validation
   - Timestamp presence validation

3. **Download Logs**
   - File download functionality
   - Download link validation
   - File existence verification
   - Filename pattern matching

4. **Page Synchronization**
   - Proper wait handling
   - Page load state management
   - Intentional delays simulation

### Additional Scenarios
5. **Logout Flow**
   - User logout functionality
   - Session clearing
   - Redirect to login page

6. **Sorting & Pagination**
   - Table sorting functionality
   - Pagination navigation
   - Item count validation
   - Sort order stability

7. **Filtering & Column Visibility**
   - Status-based filtering
   - Column visibility toggles
   - Layout persistence

8. **Concurrent Sessions**
   - Multiple user sessions
   - Race condition handling
   - Data integrity validation

9. **Cross-browser & Mobile Testing**
   - Browser compatibility
   - Mobile viewport testing
   - Responsive design validation

## Technical Requirements

### Framework & Tools
- **Playwright** for browser automation
- **Cucumber BDD** for test scenarios
- **TypeScript** for implementation
- **Node.js** runtime

### Project Structure
- Organized test automation code
- Centralized configuration
- Proper separation of concerns
- Reusable step definitions

### Best Practices
- Proper wait strategies (avoid fixed sleeps)
- Centralized locators
- Parameterized tests
- Idempotent test execution
- Comprehensive logging
- Screenshot capture on failures
- Cross-browser support
- Mobile viewport emulation

### Test Data
- Valid credentials: admin@smart.com / password123
- Test device: DVC-1234 (Active status)
- Download files: PDF files in device_logs/ directory

## Deliverables
1. Complete test automation framework
2. All test scenarios implemented and passing
3. HTML test reports generated
4. Proper project documentation
5. Code quality standards maintained

## Evaluation Criteria
- All test scenarios implemented correctly
- Proper use of automation best practices
- Code organization and maintainability
- Test reliability and stability
- Report generation and documentation
