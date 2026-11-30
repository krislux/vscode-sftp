import * as vscode from 'vscode';
import { EXTENSION_NAME } from '../constants';

/** Saved sftp.json contents by name, kept in the `sftp.templates` user setting. */
export type Templates = { [name: string]: any };

export function getTemplates(): Templates {
  return { ...vscode.workspace.getConfiguration(EXTENSION_NAME).get<Templates>('templates', {}) };
}

export function setTemplates(templates: Templates): Thenable<void> {
  return vscode.workspace
    .getConfiguration(EXTENSION_NAME)
    .update('templates', templates, vscode.ConfigurationTarget.Global);
}

/** Fields that hold secrets. `passphrase: true` means "ask me" and is fine. */
const SECRET_FIELDS = ['password', 'passphrase', 'interactiveAuth'];
/** TLS options for FTPS that hold secrets. */
const SECRET_TLS_FIELDS = ['key', 'pfx', 'passphrase'];

const hasValue = (value: any) => (Array.isArray(value) ? value.length > 0 : typeof value === 'string' && value !== '');

/**
 * Paths of the fields in `config` that hold secrets, at any depth (profiles, hop), e.g.
 * `profiles.prod.password`. Templates are synced with Settings Sync, so they must not
 * contain any.
 */
export function findSensitiveFields(config: any, path = ''): string[] {
  if (!config || typeof config !== 'object') {
    return [];
  }
  const found: string[] = [];
  Object.keys(config).forEach(key => {
    const value = config[key];
    const keyPath = Array.isArray(config) ? `${path}[${key}]` : path ? `${path}.${key}` : key;
    if (key === 'secureOptions' && value && typeof value === 'object') {
      SECRET_TLS_FIELDS.filter(field => value[field] !== undefined && value[field] !== null).forEach(field => found.push(`${keyPath}.${field}`));
    } else if (SECRET_FIELDS.includes(key) && !Array.isArray(config) && hasValue(value)) {
      found.push(keyPath);
    } else {
      found.push(...findSensitiveFields(value, keyPath));
    }
  });
  return found;
}
