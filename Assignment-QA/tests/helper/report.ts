import * as fs from 'fs-extra';
import * as path from 'node:path';
import * as reporter from 'multiple-cucumber-html-reporter';

const reportDir = 'test-results';
const hiddenJsonFiles = fs.readdirSync(reportDir).filter(
  file => file.startsWith('.') && file.endsWith('.json'),
);

if (hiddenJsonFiles.length > 0) {
  console.log('Cleaning hidden JSON files before generating the report:');
  hiddenJsonFiles.forEach(file => {
    const filePath = path.join(reportDir, file);
    console.log(`  Removing ${filePath}`);
    fs.removeSync(filePath);
  });
}

console.log('Generating HTML report...');
reporter.generate({
  jsonDir: reportDir,
  reportPath: reportDir,
  metadata: {
    browser: {
      name: 'chromium',
      version: 'latest',
    },
    device: 'Local test machine',
    platform: {
      name: 'macOS',
      version: 'latest',
    },
  },
});