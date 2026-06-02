import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User, 
  signOut 
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Request Workspace scopes
provider.addScope("https://www.googleapis.com/auth/drive.file");
provider.addScope("https://www.googleapis.com/auth/spreadsheets");
provider.addScope("https://www.googleapis.com/auth/documents");
provider.addScope("https://www.googleapis.com/auth/gmail.send");

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess: (user: User, token: string) => void,
  onAuthFailure: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Try to get token or prompt
        onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure();
    }
  });
};

// Start Google sign-in flow
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to get access token from Google Sign-In");
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.log("Sign in state updated.");
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

// Log out Google session
export const logout = async (): Promise<void> => {
  await signOut(auth);
  cachedAccessToken = null;
};

// --- Google Docs Integration ---
export const exportToGoogleDoc = async (title: string, textContent: string): Promise<string> => {
  const token = getAccessToken();
  if (!token) throw new Error("Google Authentication required. Please sign in first.");

  // 1. Create a blank document
  const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ title })
  });

  if (!createRes.ok) {
    const errorData = await createRes.json().catch(() => ({}));
    throw new Error(errorData.error?.message || "Failed to create Google Doc");
  }

  const doc = await createRes.json();
  const documentId = doc.documentId;

  // 2. Perform a batch update to insert text
  const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: textContent
          }
        }
      ]
    })
  });

  if (!updateRes.ok) {
    const errorData = await updateRes.json().catch(() => ({}));
    throw new Error(errorData.error?.message || "Failed to populate document text");
  }

  return `https://docs.google.com/document/d/${documentId}/edit`;
};

// --- Google Sheets Integration ---
export const exportToGoogleSheet = async (
  title: string, 
  headers: string[], 
  rows: any[][]
): Promise<string> => {
  const token = getAccessToken();
  if (!token) throw new Error("Google Authentication required. Please sign in first.");

  // 1. Create a blank spreadsheet
  const createRes = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      properties: { title }
    })
  });

  if (!createRes.ok) {
    const errorData = await createRes.json().catch(() => ({}));
    throw new Error(errorData.error?.message || "Failed to create Google Sheet");
  }

  const spreadsheet = await createRes.json();
  const spreadsheetId = spreadsheet.spreadsheetId;
  const sheetName = spreadsheet.sheets?.[0]?.properties?.title || "Sheet1";

  // 2. Append header row and data rows
  const allValues = [headers, ...rows];
  const range = `${sheetName}!A1`;

  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        values: allValues
      })
    }
  );

  if (!appendRes.ok) {
    const errorData = await appendRes.json().catch(() => ({}));
    throw new Error(errorData.error?.message || "Failed to populate spreadsheet cells");
  }

  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
};

// --- Gmail Integration ---
export const sendEmailViaGmail = async (
  recipient: string,
  subject: string,
  htmlBody: string
): Promise<void> => {
  const token = getAccessToken();
  if (!token) throw new Error("Google Authentication required. Please sign in first.");

  const emailLines = [
    `To: ${recipient}`,
    "Subject: " + subject,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=utf-8",
    "",
    htmlBody
  ];

  const emailStr = emailLines.join("\r\n");
  // Safely encode to base64url format
  const base64EncodedEmail = btoa(unescape(encodeURIComponent(emailStr)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const sendRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      raw: base64EncodedEmail
    })
  });

  if (!sendRes.ok) {
    const errorData = await sendRes.json().catch(() => ({}));
    throw new Error(errorData.error?.message || "Failed to send email via Gmail");
  }
};
