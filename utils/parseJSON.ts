import { Subtitle } from '../types/subtitle';

/**
 * Parses a JSON string into an array of Subtitle entries.
 * 
 * Supports:
 * - JSON Array: `[{ id?: string, start: number | string, end: number | string, text: string }]`
 * - JSON Object with custom key (e.g. `{ subtitles: [...] }` or `{ items: [...] }`)
 * 
 * Throws structural and field-level validation errors.
 */
export function parseJSON(content: string): Subtitle[] {
  let parsed: any;
  
  try {
    parsed = JSON.parse(content);
  } catch (e: any) {
    throw new Error(`Invalid JSON syntax. Failed to parse JSON: ${e.message}`);
  }
  
  let list: any[] = [];
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && typeof parsed === 'object') {
    // Search for any array property within the parent object (e.g., 'subtitles', 'items', 'data')
    const arrayKey = Object.keys(parsed).find(key => Array.isArray(parsed[key]));
    if (arrayKey) {
      list = parsed[arrayKey];
    } else {
      throw new Error(
        'Invalid JSON format. Expected a top-level array, or a root object containing a subtitle array property.'
      );
    }
  } else {
    throw new Error('Invalid JSON format. Top level must be an array or an object.');
  }
  
  const subtitles: Subtitle[] = [];
  
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== 'object') {
      throw new Error(`Parsing error at index ${i}: Element is not a valid object.`);
    }
    
    // Validate existence of keys
    if (item.start === undefined || item.start === null) {
      throw new Error(`Parsing error at index ${i}: Missing "start" field.`);
    }
    if (item.end === undefined || item.end === null) {
      throw new Error(`Parsing error at index ${i}: Missing "end" field.`);
    }
    if (item.text === undefined || item.text === null) {
      throw new Error(`Parsing error at index ${i}: Missing "text" field.`);
    }
    
    // Normalize and convert types
    const id = item.id !== undefined && item.id !== null ? String(item.id).trim() : (i + 1).toString();
    const start = parseFloat(item.start);
    const end = parseFloat(item.end);
    const text = String(item.text).trim();
    
    if (isNaN(start)) {
      throw new Error(`Parsing error at index ${i} (ID: ${id}): "start" is not a valid number (got "${item.start}").`);
    }
    if (isNaN(end)) {
      throw new Error(`Parsing error at index ${i} (ID: ${id}): "end" is not a valid number (got "${item.end}").`);
    }
    if (start < 0) {
      throw new Error(`Parsing error at index ${i} (ID: ${id}): "start" time cannot be negative (${start}s).`);
    }
    if (end < 0) {
      throw new Error(`Parsing error at index ${i} (ID: ${id}): "end" time cannot be negative (${end}s).`);
    }
    if (start > end) {
      throw new Error(
        `Parsing error at index ${i} (ID: ${id}): "start" time (${start}s) cannot be after "end" time (${end}s).`
      );
    }
    
    subtitles.push({
      id,
      start,
      end,
      text
    });
  }
  
  return subtitles;
}
