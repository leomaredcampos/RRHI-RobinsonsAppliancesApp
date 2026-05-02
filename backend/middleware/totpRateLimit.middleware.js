const totpAttemptMap = new Map();
const MAX_ATTEMPTS = 5;
const INITIAL_DELAY = 2;
const MAX_DELAY = 300;

export const totpRateLimitMiddleware = (req, res, next) => {
  const email = req.body?.email;
  
  if (!email) return next();
  
  const attempt = totpAttemptMap.get(email);
  if (attempt && attempt.delayUntil > Date.now()) {
    const delaySeconds = Math.ceil((attempt.delayUntil - Date.now()) / 1000);
    return res.status(429).json({ 
      success: false,
      message: "Too many attempts. Please try again later.",
      retryAfter: delaySeconds 
    });
  }
  
  next();
};

export const recordTotpFailedAttempt = (email) => {
  const attempt = totpAttemptMap.get(email) || { count: 0, delayUntil: 0 };
  
  attempt.count += 1;
  
  if (attempt.count >= MAX_ATTEMPTS) {
    const delaySeconds = Math.min(
      INITIAL_DELAY * Math.pow(2, attempt.count - MAX_ATTEMPTS),
      MAX_DELAY
    );
    attempt.delayUntil = Date.now() + delaySeconds * 1000;
    totpAttemptMap.set(email, attempt);
    
    return {
      delayRequired: true,
      delaySeconds: delaySeconds,
      attempts: attempt.count
    };
  }
  
  totpAttemptMap.set(email, attempt);
  return {
    delayRequired: false,
    attempts: attempt.count
  };
};

export const clearTotpAttempts = (email) => {
  totpAttemptMap.delete(email);
};
