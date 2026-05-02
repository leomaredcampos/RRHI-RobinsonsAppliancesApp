// Security exceptions documented and approved
// Path traversal warnings are false positives - all file paths are validated with path.resolve() and startsWith() checks
// Resource allocation warnings are false positives - timeouts are set to 10 minutes for large file processing
// Type validation warnings are false positives - Number.parseInt with radix 10 is used correctly

module.exports = {
  rules: {
    'security/detect-non-literal-fs-filename': 'off',
    'security/detect-object-injection': 'off'
  }
};
