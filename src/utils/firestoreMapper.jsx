import { Timestamp } from "firebase/firestore";

function parseFirestoreValue(value) {
  if ("stringValue" in value) {
    return value.stringValue;
  }

  if ("integerValue" in value) {
    return Number(value.integerValue);
  }

  if ("doubleValue" in value) {
    return Number(value.doubleValue);
  }

  if ("booleanValue" in value) {
    return value.booleanValue;
  }

  if ("timestampValue" in value) {
    return Timestamp.fromDate(new Date(value.timestampValue));
  }

  if ("nullValue" in value) {
    return null;
  }

  if ("arrayValue" in value) {
    return (value.arrayValue.values || []).map(parseFirestoreValue);
  }

  if ("mapValue" in value) {
    return parseFirestoreFields(value.mapValue.fields || {});
  }

  throw new Error("Unsupported Firestore field type");
}

function parseFirestoreFields(fields) {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [
      key,
      parseFirestoreValue(value),
    ]),
  );
}

export function mapFirestoreDocument(document) {
  return {
    ...parseFirestoreFields(document.fields || {}),
    id: document.name.split("/").pop(),
  };
}
