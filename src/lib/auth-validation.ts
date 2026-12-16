export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type AuthIntent = "buy" | "sell";

export type LoginValues = {
  email: string;
  password: string;
};

export type LoginErrors = Partial<Record<keyof LoginValues, string>>;

export type RegisterValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  hasPhoto: boolean;
};

export type RegisterErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword" | "photo", string>
>;

export const PASSWORD_RULES = [
  {
    key: "length",
    label: "6+ characters",
    test: (value: string) => value.length >= 6,
  },
  {
    key: "uppercase",
    label: "One uppercase",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    key: "lowercase",
    label: "One lowercase",
    test: (value: string) => /[a-z]/.test(value),
  },
] as const;

export function getPasswordChecks(password: string) {
  return PASSWORD_RULES.map((rule) => ({
    key: rule.key,
    label: rule.label,
    met: rule.test(password),
  }));
}

export const MAX_PROFILE_PHOTO_BYTES = 2 * 1024 * 1024;
const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return "Please enter your email address.";
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Enter a valid email address, like you@example.com.";
  }
  return undefined;
}

export function validateLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  if (!values.password) errors.password = "Please enter your password.";
  return errors;
}

export function validateRegistration(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};
  const name = values.name.trim();

  if (!name) {
    errors.name = "Please enter your full name.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (name.length > 60) {
    errors.name = "Name must be 60 characters or fewer.";
  }

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  if (!values.password) {
    errors.password = "Please create a password.";
  } else if (!getPasswordChecks(values.password).every((rule) => rule.met)) {
    errors.password =
      "Use at least 6 characters with both uppercase and lowercase letters.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords don't match. Try again.";
  }

  if (!values.hasPhoto) {
    errors.photo = "Please upload a profile photo.";
  }

  return errors;
}

export function validateProfilePhotoFile(file: File): string | undefined {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    return "Upload a JPG, PNG or WebP image.";
  }
  if (file.size > MAX_PROFILE_PHOTO_BYTES) {
    return "That image is larger than 2 MB. Choose a smaller file.";
  }
  return undefined;
}
