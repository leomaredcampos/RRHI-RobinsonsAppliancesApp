const attemptMap = new Map();
const MAX_ATTEMPTS = 5;
const INITIAL_DELAY = 2;
const MAX_DELAY = 300;

export const rateLimitMiddleware = (req, res, next) => {
  const ip = req.ip;
  const key = `${ip}:${req.body?.email || ''}`;
  
  const attempt = attemptMap.get(key);
  if (attempt && attempt.delayUntil > Date.now()) {
    const delaySeconds = Math.ceil((attempt.delayUntil - Date.now()) / 1000);
    return res.status(429).json({ 
      message: "Too many attempts. Please try again later.",
      retryAfter: delaySeconds 
    });
  }
  
  next();
};

export const recordFailedAttempt = (ip, email) => {
  const key = `${ip}:${email}`;
  const attempt = attemptMap.get(key) || { count: 0, delayUntil: 0 };
  
  attempt.count += 1;
  
  if (attempt.count >= MAX_ATTEMPTS) {
    const delaySeconds = Math.min(
      INITIAL_DELAY * Math.pow(2, attempt.count - MAX_ATTEMPTS),
      MAX_DELAY
    );
    attempt.delayUntil = Date.now() + delaySeconds * 1000;
    attemptMap.set(key, attempt);
    
    return {
      delayRequired: true,
      delaySeconds: delaySeconds,
      attempts: attempt.count
    };
  }
  
  attemptMap.set(key, attempt);
  return {
    delayRequired: false,
    attempts: attempt.count
  };
};

export const clearAttempts = (ip, email) => {
  const key = `${ip}:${email}`;
  attemptMap.delete(key);
};
