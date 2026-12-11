import crypto from "crypto";
import { ApiError } from "@/core/errors/ApiError";

export interface PasswordContext {
    name?: string;
    username?: string;
    email?: string;
}

const HIBP_RANGE_API = "https://api.pwnedpasswords.com/range/";
const HIBP_TIMEOUT_MS = 3000;

/**
 * Checks whether a password contains an ascending or descending ASCII sequence
 * of `minRun` or more characters (e.g., "12345", "abcde") without hardcoded lists.
 */
function hasSequentialRun(password: string, minRun = 5): boolean {
    if (password.length < minRun) return false;

    const lower = password.toLowerCase();
    let ascRun = 1;
    let descRun = 1;

    for (let i = 1; i < lower.length; i++) {
        const prev = lower.charCodeAt(i - 1);
        const curr = lower.charCodeAt(i);

        if (curr - prev === 1) {
            ascRun += 1;
            descRun = 1;
        } else if (prev - curr === 1) {
            descRun += 1;
            ascRun = 1;
        } else {
            ascRun = 1;
            descRun = 1;
        }

        if (ascRun >= minRun || descRun >= minRun) {
            return true;
        }
    }

    return false;
}

/**
 * Checks whether the password contains user-identifying terms (name tokens,
 * username, or email local-part) to prevent predictable credentials.
 */
function containsPersonalInfo(password: string, context?: PasswordContext): boolean {
    if (!context) return false;
    const normalizedPassword = password.toLowerCase();

    const candidates: string[] = [];
    if (context.username) candidates.push(context.username);
    if (context.email) {
        const localPart = context.email.split("@")[0];
        if (localPart) candidates.push(localPart);
    }
    if (context.name) {
        candidates.push(...context.name.split(/\s+/));
    }

    return candidates.some((term) => {
        const cleaned = term.trim().toLowerCase();
        return cleaned.length >= 3 && normalizedPassword.includes(cleaned);
    });
}

/**
 * Queries the Have I Been Pwned Pwned Passwords API using SHA-1 k-anonymity.
 * Only the first 5 characters of the SHA-1 hash are transmitted over HTTPS;
 * no password or full hash ever leaves the server, and no common passwords
 * are hardcoded in source code.
 */
async function checkCompromisedPassword(password: string): Promise<{ isCommon: boolean; count: number }> {
    const sha1 = crypto.createHash("sha1").update(password, "utf8").digest("hex").toUpperCase();
    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HIBP_TIMEOUT_MS);

    try {
        const response = await fetch(`${HIBP_RANGE_API}${prefix}`, {
            method: "GET",
            headers: {
                "Add-Padding": "true",
                "User-Agent": "StudyRoom-Password-Validation",
            },
            signal: controller.signal,
        });

        if (!response.ok) {
            console.warn(`HIBP range check returned status ${response.status}; skipping breach check.`);
            return { isCommon: false, count: 0 };
        }

        const body = await response.text();
        const lines = body.split(/\r?\n/);

        for (const line of lines) {
            const [hashSuffix, countStr] = line.split(":");
            if (hashSuffix?.trim().toUpperCase() === suffix) {
                const count = parseInt(countStr?.trim() || "0", 10);
                if (count > 0) {
                    return { isCommon: true, count };
                }
            }
        }

        return { isCommon: false, count: 0 };
    } catch (error) {
        console.warn("HIBP password check unavailable; falling back to structural checks.", error);
        return { isCommon: false, count: 0 };
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Validates password strength, uniqueness against user context, and whether
 * the password is a commonly used / previously breached password.
 */
const validatePassword = async (password: string, context?: PasswordContext): Promise<void> => {
    if (!password || typeof password !== "string") {
        throw new ApiError(400, "Password is required!");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters long!");
    }

    if (password.length > 128) {
        throw new ApiError(400, "Password must not exceed 128 characters!");
    }

    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    const classCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

    if (classCount < 3) {
        throw new ApiError(
            400,
            "Password must include at least 3 of: lowercase, uppercase, numbers, and special characters!"
        );
    }

    if (/(.)\1{3,}/.test(password)) {
        throw new ApiError(400, "Password cannot contain 4 or more repeated characters in a row!");
    }

    if (hasSequentialRun(password, 5)) {
        throw new ApiError(400, "Password cannot contain long sequential character patterns!");
    }

    if (containsPersonalInfo(password, context)) {
        throw new ApiError(400, "Password cannot contain your name, username, or email!");
    }

    const { isCommon } = await checkCompromisedPassword(password);
    if (isCommon) {
        throw new ApiError(
            400,
            "This password is too commonly used or has appeared in data breaches. Please choose a more unique password!"
        );
    }
};

export const passwordValidationService = {
    validatePassword,
    checkCompromisedPassword,
};
