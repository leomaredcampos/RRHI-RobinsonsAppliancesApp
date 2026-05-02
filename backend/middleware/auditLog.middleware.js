export const logLoginAttempt = (email, ip, success, details = '') => {
  const timestamp = new Date().toISOString();
  const status = success ? 'SUCCESS' : 'FAILED';
  console.log(`[AUDIT] ${timestamp} | LOGIN ${status} | Email: ${email} | IP: ${ip} | ${details}`);
};

export const logAccountLockout = (email, ip, reason) => {
  const timestamp = new Date().toISOString();
  console.log(`[AUDIT] ${timestamp} | ACCOUNT LOCKOUT | Email: ${email} | IP: ${ip} | Reason: ${reason}`);
};

export const logTotpSetup = (email, action) => {
  const timestamp = new Date().toISOString();
  console.log(`[AUDIT] ${timestamp} | TOTP SETUP ${action.toUpperCase()} | Email: ${email}`);
};

export const logTotpDisable = (email, reason) => {
  const timestamp = new Date().toISOString();
  console.log(`[AUDIT] ${timestamp} | TOTP DISABLED | Email: ${email} | Reason: ${reason}`);
};
