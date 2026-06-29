export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim());
}

export function isValidPassword(password) {
  if (!password || typeof password !== 'string') return false;
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  return true;
}

export function isValidPhone(phone) {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
  return /^\d{7,15}$/.test(cleaned);
}

export function isValidZipCode(zip) {
  if (!zip) return false;
  return /^\d{5}(-\d{4})?$/.test(zip.trim());
}

export function isValidCardNumber(number) {
  if (!number) return false;
  const digits = number.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function isValidCVV(cvv) {
  if (!cvv) return false;
  const cleaned = cvv.replace(/\D/g, '');
  return cleaned.length >= 3 && cleaned.length <= 4;
}

export function isValidExpiry(month, year) {
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);

  if (isNaN(m) || isNaN(y)) return false;
  if (m < 1 || m > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;

  const fullYear = y < 100 ? 2000 + y : y;
  if (fullYear < now.getFullYear()) return false;
  if (fullYear === now.getFullYear() && m < currentMonth) return false;

  return true;
}

export function isValidName(name) {
  if (!name || typeof name !== 'string') return false;
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 100) return false;
  return /^[a-zA-Z\s\-\'\.]+$/.test(trimmed);
}

export function isValidAddress(address) {
  if (!address || typeof address !== 'string') return false;
  const trimmed = address.trim();
  if (trimmed.length < 5 || trimmed.length > 200) return false;
  return true;
}

export function isValidUrl(url) {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function isPositiveNumber(value) {
  if (value === null || value === undefined) return false;
  const num = Number(value);
  return !isNaN(num) && num >= 0;
}

export function sanitizeHTML(string) {
  if (!string && string !== '') return '';
  const temp = document.createElement('div');
  temp.textContent = string;
  return temp.innerHTML;
}

export function escapeHTML(string) {
  if (!string && string !== '') return '';
  const htmlEntities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return String(string).replace(/[&<>"']/g, char => htmlEntities[char]);
}

export function validateForm(formData, rules) {
  const errors = {};

  for (const [field, fieldRules] of Object.entries(rules)) {
    const value = formData[field];

    for (const rule of fieldRules) {
      if (rule.required && (!value || (typeof value === 'string' && !value.trim()))) {
        errors[field] = rule.message || `${field} is required`;
        break;
      }

      if (value) {
        if (rule.minLength && String(value).length < rule.minLength) {
          errors[field] = rule.message || `${field} must be at least ${rule.minLength} characters`;
          break;
        }
        if (rule.maxLength && String(value).length > rule.maxLength) {
          errors[field] = rule.message || `${field} must be at most ${rule.maxLength} characters`;
          break;
        }
        if (rule.pattern && !rule.pattern.test(value)) {
          errors[field] = rule.message || `${field} is not valid`;
          break;
        }
        if (rule.custom && !rule.custom(value, formData)) {
          errors[field] = rule.message || `${field} is not valid`;
          break;
        }
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function passwordStrength(password) {
  if (!password) return { score: 0, label: 'Empty', color: '#666' };

  let score = 0;

  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (password.length >= 16) score += 1;

  const levels = [
    { maxScore: 1, label: 'Weak', color: '#ef4444' },
    { maxScore: 3, label: 'Fair', color: '#f59e0b' },
    { maxScore: 5, label: 'Good', color: '#3b82f6' },
    { maxScore: 7, label: 'Strong', color: '#10b981' },
  ];

  const level = levels.find(l => score <= l.maxScore) || levels[levels.length - 1];

  return { score, maxScore: 7, label: level.label, color: level.color };
}

export function isStrongPassword(password) {
  return passwordStrength(password).score >= 5;
}

export const escapeHtml = escapeHTML;
