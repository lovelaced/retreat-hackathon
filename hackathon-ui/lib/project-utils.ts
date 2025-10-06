import { ProjectMetadata } from "@/types/project";

/**
 * Safely parse project metadata from a JSON string
 * @param metadataString - JSON string containing project metadata
 * @returns Parsed ProjectMetadata object
 * @throws Error if parsing fails or metadata is invalid
 */
export function parseProjectMetadata(metadataString: string): ProjectMetadata {
  try {
    const parsed = JSON.parse(metadataString);

    // Validate required fields
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Metadata must be an object');
    }

    if (typeof parsed.name !== 'string' || !parsed.name.trim()) {
      throw new Error('Project name is required and must be a non-empty string');
    }

    if (typeof parsed.description !== 'string' || !parsed.description.trim()) {
      throw new Error('Project description is required and must be a non-empty string');
    }

    if (!Array.isArray(parsed.teamMembers) || parsed.teamMembers.length === 0) {
      throw new Error('Team members must be a non-empty array');
    }

    if (!parsed.teamMembers.every((member: unknown) => typeof member === 'string' && member.trim())) {
      throw new Error('All team members must be non-empty strings');
    }

    if (typeof parsed.category !== 'string' || !parsed.category.trim()) {
      throw new Error('Project category is required and must be a non-empty string');
    }

    // Validate optional fields if present
    if (parsed.githubUrl !== undefined && typeof parsed.githubUrl !== 'string') {
      throw new Error('GitHub URL must be a string if provided');
    }

    if (parsed.demoUrl !== undefined && typeof parsed.demoUrl !== 'string') {
      throw new Error('Demo URL must be a string if provided');
    }

    return {
      name: parsed.name.trim(),
      description: parsed.description.trim(),
      teamMembers: parsed.teamMembers.map((member: string) => member.trim()),
      category: parsed.category.trim(),
      githubUrl: parsed.githubUrl?.trim() || undefined,
      demoUrl: parsed.demoUrl?.trim() || undefined,
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Invalid JSON format in metadata string');
    }
    throw error;
  }
}

/**
 * Format project metadata as a JSON string for contract storage
 * @param metadata - ProjectMetadata object to stringify
 * @returns JSON string representation of the metadata
 */
export function formatProjectMetadata(metadata: ProjectMetadata): string {
  // Create a clean object with only defined fields
  const cleanMetadata: Partial<ProjectMetadata> = {
    name: metadata.name,
    description: metadata.description,
    teamMembers: metadata.teamMembers,
    category: metadata.category,
  };

  if (metadata.githubUrl) {
    cleanMetadata.githubUrl = metadata.githubUrl;
  }

  if (metadata.demoUrl) {
    cleanMetadata.demoUrl = metadata.demoUrl;
  }

  return JSON.stringify(cleanMetadata);
}

/**
 * Validate project metadata and return an array of validation errors
 * @param metadata - Partial ProjectMetadata object to validate
 * @returns Array of validation error messages (empty if valid)
 */
export function validateMetadata(metadata: Partial<ProjectMetadata>): string[] {
  const errors: string[] = [];

  // Validate name
  if (!metadata.name) {
    errors.push('Project name is required');
  } else if (typeof metadata.name !== 'string') {
    errors.push('Project name must be a string');
  } else if (!metadata.name.trim()) {
    errors.push('Project name cannot be empty or whitespace only');
  } else if (metadata.name.length > 100) {
    errors.push('Project name must be 100 characters or less');
  }

  // Validate description
  if (!metadata.description) {
    errors.push('Project description is required');
  } else if (typeof metadata.description !== 'string') {
    errors.push('Project description must be a string');
  } else if (!metadata.description.trim()) {
    errors.push('Project description cannot be empty or whitespace only');
  } else if (metadata.description.length > 1000) {
    errors.push('Project description must be 1000 characters or less');
  }

  // Validate team members
  if (!metadata.teamMembers) {
    errors.push('Team members are required');
  } else if (!Array.isArray(metadata.teamMembers)) {
    errors.push('Team members must be an array');
  } else if (metadata.teamMembers.length === 0) {
    errors.push('At least one team member is required');
  } else if (metadata.teamMembers.length > 10) {
    errors.push('Maximum 10 team members allowed');
  } else {
    metadata.teamMembers.forEach((member, index) => {
      if (typeof member !== 'string') {
        errors.push(`Team member at index ${index} must be a string`);
      } else if (!member.trim()) {
        errors.push(`Team member at index ${index} cannot be empty or whitespace only`);
      } else if (member.length > 50) {
        errors.push(`Team member at index ${index} must be 50 characters or less`);
      }
    });
  }

  // Validate category
  if (!metadata.category) {
    errors.push('Project category is required');
  } else if (typeof metadata.category !== 'string') {
    errors.push('Project category must be a string');
  } else if (!metadata.category.trim()) {
    errors.push('Project category cannot be empty or whitespace only');
  } else if (metadata.category.length > 50) {
    errors.push('Project category must be 50 characters or less');
  }

  // Validate optional GitHub URL
  if (metadata.githubUrl !== undefined) {
    if (typeof metadata.githubUrl !== 'string') {
      errors.push('GitHub URL must be a string');
    } else if (metadata.githubUrl && !isValidUrl(metadata.githubUrl)) {
      errors.push('GitHub URL must be a valid URL');
    } else if (metadata.githubUrl.length > 200) {
      errors.push('GitHub URL must be 200 characters or less');
    }
  }

  // Validate optional Demo URL
  if (metadata.demoUrl !== undefined) {
    if (typeof metadata.demoUrl !== 'string') {
      errors.push('Demo URL must be a string');
    } else if (metadata.demoUrl && !isValidUrl(metadata.demoUrl)) {
      errors.push('Demo URL must be a valid URL');
    } else if (metadata.demoUrl.length > 200) {
      errors.push('Demo URL must be 200 characters or less');
    }
  }

  return errors;
}

/**
 * Helper function to validate URL format
 * @param url - String to validate as URL
 * @returns true if valid URL, false otherwise
 */
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
