export type AuthRole = "admin" | "user" | "seller";

export type AuthUser = {
  id?: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: AuthRole | string | null;
  sellerStatus?: string | null;
};

export type SignInInput = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  image: string;
  role: "user" | "seller";
};

export type AuthResponse = {
  user?: AuthUser;
  token?: string | null;
  redirect?: boolean;
  url?: string | null;
};

export class AuthApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.code = code;
  }
}

const AUTH_BASE_URL = (
  process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? "/api/auth"
).replace(/\/+$/, "");

function mapAuthError(
  status: number,
  code?: string,
  serverMessage?: string,
): string {
  if (!status) {
    return "We couldn't reach the server. Check your connection and try again.";
  }

  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Incorrect email or password. Please check your details and try again.";
    case "USER_ALREADY_EXISTS":
    case "EMAIL_ALREADY_EXISTS":
      return "An account with this email already exists. Try logging in instead.";
    case "TOO_MANY_REQUESTS":
      return "Too many attempts. Please wait a moment and try again.";
    case "PASSWORD_TOO_SHORT":
      return "Your password is too short. Use at least 6 characters.";
    case "PASSWORD_TOO_LONG":
      return "Your password is too long. Please choose a shorter one.";
    default:
      break;
  }

  if (status === 401) {
    return "Incorrect email or password. Please check your details and try again.";
  }
  if (status === 409) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (status === 422 && serverMessage && /already exists|already registered/i.test(serverMessage)) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (status === 429) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (status === 404) {
    return "Secure authentication isn't available right now. Please try again shortly.";
  }
  if (status >= 500) {
    return "Something went wrong on our side. Please try again in a moment.";
  }
  if (serverMessage && serverMessage.length <= 160) {
    return serverMessage;
  }
  return "We couldn't complete that request. Please try again.";
}

async function authRequest<T>(path: string, body: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${AUTH_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthApiError(
      "We couldn't reach the server. Check your connection and try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const errorBody = data as {
      message?: string;
      code?: string;
      error?: string;
    } | null;
    const message = errorBody?.message ?? errorBody?.error;
    const code = errorBody?.code;

    throw new AuthApiError(
      mapAuthError(response.status, code, message),
      response.status,
      code,
    );
  }

  return data as T;
}

export function signIn(input: SignInInput) {
  return authRequest<AuthResponse>("/sign-in/email", input);
}

// ছবি আগে Cloudinary-তে আপলোড হয়; database-এ শুধু ছোট https লিংক যায়
async function uploadProfileImage(dataUrl: string): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !preset) {
    throw new AuthApiError(
      "Image upload isn't configured. Please contact support.",
      500,
      "UPLOAD_NOT_CONFIGURED",
    );
  }

  let blob: Blob;
  try {
    blob = await (await fetch(dataUrl)).blob();
  } catch {
    throw new AuthApiError(
      "We couldn't read your photo. Please choose another image.",
      400,
      "UPLOAD_READ_FAILED",
    );
  }

  const formData = new FormData();
  formData.append("file", blob);
  formData.append("upload_preset", preset);

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: formData },
    );
  } catch {
    throw new AuthApiError(
      "We couldn't upload your photo. Check your connection and try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  const result = await response.json().catch(() => null);
  const url: string | undefined = result?.secure_url;

  if (!response.ok || !url) {
    throw new AuthApiError(
      "We couldn't upload your photo. Please try a different image.",
      response.status || 500,
      "UPLOAD_FAILED",
    );
  }
  return url;
}

export async function signUp(input: SignUpInput) {
  const imageUrl = await uploadProfileImage(input.image);
  return authRequest<AuthResponse>("/sign-up/email", {
    ...input,
    image: imageUrl,
  });
}

export function isEmailTakenError(error: AuthApiError) {
  return (
    error.code === "USER_ALREADY_EXISTS" ||
    error.code === "EMAIL_ALREADY_EXISTS" ||
    error.status === 409 ||
    /already exists|already registered/i.test(error.message)
  );
}

export function getDashboardPath(user?: AuthUser | null) {
  if (user?.role === "admin") return "/dashboard/admin";
  if (user?.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}