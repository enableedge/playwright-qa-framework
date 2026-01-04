/**
 * ============================================
 * CSV HELPER UTILITIES (Day 6)
 * ============================================
 *
 * Helper functions for reading and parsing CSV files
 * for data-driven testing.
 *
 * WHY USE CSV FOR TEST DATA?
 * --------------------------
 * 1. Easy to edit in Excel/Google Sheets
 * 2. Non-technical team members can add test cases
 * 3. Version control friendly (text-based)
 * 4. Can have hundreds of test cases without code changes
 *
 * USAGE:
 * ------
 * const { readCSV, readJSON } = require('../utils/csvHelper');
 *
 * // Read CSV file
 * const users = await readCSV('test-data/users.csv');
 *
 * // Read JSON file (simpler, no parsing needed)
 * const users = readJSON('test-data/users.json');
 */

const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

/**
 * ============================================
 * READ CSV FILE
 * ============================================
 *
 * Reads a CSV file and returns an array of objects.
 * Each row becomes an object with column headers as keys.
 *
 * @param {string} filePath - Path to CSV file (relative to project root)
 * @param {object} options - csv-parse options
 * @returns {Array<object>} Array of row objects
 *
 * @example
 * // CSV file:
 * // email,password,shouldSucceed
 * // test@example.com,pass123,true
 *
 * const users = readCSV('test-data/users.csv');
 * // Returns: [{ email: 'test@example.com', password: 'pass123', shouldSucceed: 'true' }]
 */
function readCSV(filePath, options = {}) {
  // Resolve path relative to project root
  const absolutePath = path.resolve(process.cwd(), filePath);

  // Read file contents
  const fileContent = fs.readFileSync(absolutePath, 'utf-8');

  // Parse CSV with default options
  const records = parse(fileContent, {
    columns: true,           // Use first row as column headers
    skip_empty_lines: true,  // Ignore empty lines
    trim: true,              // Trim whitespace from values
    ...options,              // Allow custom options to override
  });

  // Convert string 'true'/'false' to boolean for shouldSucceed
  return records.map((record) => ({
    ...record,
    shouldSucceed: record.shouldSucceed === 'true',
  }));
}

/**
 * ============================================
 * READ JSON FILE
 * ============================================
 *
 * Reads a JSON file and returns the parsed data.
 * Simpler than CSV - no parsing library needed!
 *
 * @param {string} filePath - Path to JSON file (relative to project root)
 * @returns {Array<object>} Parsed JSON data
 *
 * @example
 * const users = readJSON('test-data/users.json');
 * // Returns array of user objects directly
 */
function readJSON(filePath) {
  const absolutePath = path.resolve(process.cwd(), filePath);
  const fileContent = fs.readFileSync(absolutePath, 'utf-8');
  return JSON.parse(fileContent);
}

/**
 * ============================================
 * GET TEST DATA BY TYPE
 * ============================================
 *
 * Filter test data by expected result type.
 * Useful when you want to run only positive or negative tests.
 *
 * @param {Array<object>} data - Array of test data objects
 * @param {boolean} shouldSucceed - Filter by expected success/failure
 * @returns {Array<object>} Filtered test data
 *
 * @example
 * const allUsers = readJSON('test-data/users.json');
 * const validUsers = filterByExpectedResult(allUsers, true);
 * const invalidUsers = filterByExpectedResult(allUsers, false);
 */
function filterByExpectedResult(data, shouldSucceed) {
  return data.filter((item) => item.shouldSucceed === shouldSucceed);
}

/**
 * ============================================
 * FORMAT TEST NAME
 * ============================================
 *
 * Creates a descriptive test name from test data.
 * Makes test reports easy to read.
 *
 * @param {object} data - Test data object
 * @param {string} prefix - Optional prefix for test name
 * @returns {string} Formatted test name
 *
 * @example
 * formatTestName({ email: 'test@example.com', description: 'Valid user' })
 * // Returns: "Valid user (test@example.com)"
 */
function formatTestName(data, prefix = '') {
  const email = data.email || '(empty)';
  const description = data.description || 'Test case';
  const prefixStr = prefix ? `${prefix} - ` : '';
  return `${prefixStr}${description} (${email})`;
}

/**
 * ============================================
 * GENERATE TEST CASES FROM DATA
 * ============================================
 *
 * Utility to help generate test.describe blocks
 * from data arrays. Returns formatted test info.
 *
 * @param {Array<object>} data - Array of test data
 * @returns {Array<object>} Array with added testName property
 */
function prepareTestCases(data) {
  return data.map((item, index) => ({
    ...item,
    testName: formatTestName(item),
    testIndex: index + 1,
  }));
}

module.exports = {
  readCSV,
  readJSON,
  filterByExpectedResult,
  formatTestName,
  prepareTestCases,
};
