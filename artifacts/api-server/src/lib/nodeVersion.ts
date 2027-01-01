/**
 * The oldest Node.js FermentOS runs on: 22.12. The PDF reader behind kit-sheet
 * import (pdf.js, via unpdf) fails to load on anything before 22, and the SFTP
 * client behind remote backups (ssh2-sftp-client 13) requires 22.12.
 * install.sh and update.sh check the same version.
 */
export const MIN_NODE = { major: 22, minor: 12 } as const;

/** "22.12", for messages. */
export const MIN_NODE_VERSION = `${MIN_NODE.major}.${MIN_NODE.minor}`;

export function nodeMajor(version: string = process.versions.node): number {
  return Number(version.replace(/^v/, "").split(".")[0]);
}

export function isNodeSupported(version: string = process.versions.node): boolean {
  const [major = 0, minor = 0] = version.replace(/^v/, "").split(".").map(Number);
  return major > MIN_NODE.major || (major === MIN_NODE.major && minor >= MIN_NODE.minor);
}
