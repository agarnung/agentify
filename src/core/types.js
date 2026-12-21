/**
 * Tipos compartidos del núcleo. Sin dependencias y sin nada del concurso.
 *
 * @typedef {Object} Document
 * @property {string} id
 * @property {string} title
 * @property {string} url
 * @property {string} text
 * @property {string[]} [tags]
 *
 * @typedef {Object} JsonSchema
 * @property {'object'|'string'|'number'|'boolean'} type
 * @property {Record<string, JsonSchema>} [properties]
 * @property {string[]} [required]
 * @property {Array<string|number>} [enum]
 *
 * @typedef {Object} Action
 * @property {string} name
 * @property {string} description
 * @property {'read'|'write'|'irreversible'} effect
 * @property {JsonSchema} parameters
 * @property {(args: Object) => Promise<Object>} run
 *
 * @typedef {Object} Message
 * @property {'system'|'user'|'assistant'} role
 * @property {string} content
 *
 * @typedef {Object} Provider
 * @property {string} name
 * @property {(opts?: Object) => Promise<void>} init
 * @property {(messages: Message[], opts?: Object) => AsyncGenerator<string>} stream
 * @property {(messages: Message[], opts?: Object) => Promise<string>} complete
 * @property {() => Promise<void>} unload
 */

export const EFFECTS = ['read', 'write', 'irreversible'];
