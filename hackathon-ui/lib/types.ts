/**
 * Project Metadata Types
 */
export interface ProjectMetadata {
  name: string;
  description: string;
  teamName?: string;
  teamMembers?: string[];
  category?: string;
  githubUrl?: string;
  repoUrl?: string;
  demoUrl?: string;
}

/**
 * Project with Contract Data
 */
export interface Project {
  id: bigint;
  metadata: string;
  votes: bigint;
}

/**
 * Parsed Project with Metadata
 */
export interface ParsedProject extends Project {
  parsedMetadata: ProjectMetadata | null;
}

/**
 * Parse metadata JSON string safely
 */
export function parseProjectMetadata(metadataString: string): ProjectMetadata | null {
  try {
    console.log('Parsing metadata:', metadataString);
    const parsed = JSON.parse(metadataString) as ProjectMetadata;
    console.log('Parsed result:', parsed);
    return parsed;
  } catch (e) {
    console.error('Failed to parse metadata:', metadataString, e);
    return null;
  }
}

/**
 * Stringify metadata for contract storage
 */
export function stringifyProjectMetadata(metadata: ProjectMetadata): string {
  return JSON.stringify(metadata);
}
