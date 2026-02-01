"use strict";
/**
 * Simplified Offline Storage System Implementation
 * Handles local data storage with basic SQLite integration
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfflineStorage = void 0;
const sqlite3 = __importStar(require("sqlite3"));
const crypto = __importStar(require("crypto"));
const LZString = __importStar(require("lz-string"));
const node_cache_1 = __importDefault(require("node-cache"));
const enums_1 = require("../../types/enums");
class OfflineStorage {
    constructor(dbPath = './data/gramai.db', encryptionKey) {
        this.isInitialized = false;
        this.isClosed = false;
        this.db = new sqlite3.Database(dbPath);
        this.cache = new node_cache_1.default({
            stdTTL: 3600, // 1 hour default TTL
            maxKeys: 1000,
            useClones: false
        });
        this.encryptionKey = encryptionKey || this.generateEncryptionKey();
    }
    /**
     * Initialize the database schema
     */
    async initialize() {
        if (this.isInitialized)
            return;
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                // Create content table
                this.db.run(`
          CREATE TABLE IF NOT EXISTS content (
            id TEXT PRIMARY KEY,
            category TEXT NOT NULL,
            language TEXT NOT NULL,
            title TEXT,
            content_data TEXT NOT NULL,
            metadata TEXT,
            version INTEGER DEFAULT 1,
            last_updated INTEGER NOT NULL,
            access_count INTEGER DEFAULT 0,
            last_accessed INTEGER,
            priority_score REAL DEFAULT 0.0
          )
        `, (err) => {
                    if (err) {
                        reject(new Error(`Failed to create content table: ${err.message}`));
                        return;
                    }
                });
                // Create indexes
                this.db.run('CREATE INDEX IF NOT EXISTS idx_category ON content(category)');
                this.db.run('CREATE INDEX IF NOT EXISTS idx_language ON content(language)');
                this.db.run('CREATE INDEX IF NOT EXISTS idx_last_updated ON content(last_updated)');
                this.isInitialized = true;
                resolve();
            });
        });
    }
    /**
     * Store content items with encryption and compression
     */
    async storeContent(content) {
        await this.initialize();
        const now = Date.now();
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                this.db.run('BEGIN TRANSACTION');
                let completed = 0;
                let hasError = false;
                const handleComplete = () => {
                    completed++;
                    if (completed === content.length && !hasError) {
                        this.db.run('COMMIT', (err) => {
                            if (err) {
                                reject(new Error(`Failed to commit transaction: ${err.message}`));
                            }
                            else {
                                resolve();
                            }
                        });
                    }
                };
                const handleError = (error) => {
                    if (!hasError) {
                        hasError = true;
                        this.db.run('ROLLBACK');
                        reject(error);
                    }
                };
                for (const item of content) {
                    try {
                        // Compress and encrypt content
                        const compressedContent = LZString.compress(JSON.stringify(item.content));
                        const encryptedContent = this.encrypt(compressedContent);
                        // Prepare metadata
                        const metadataStr = JSON.stringify(item.metadata);
                        const encryptedMetadata = this.encrypt(metadataStr);
                        // Calculate priority score
                        const priorityScore = this.calculatePriorityScore(item);
                        // Insert or update content
                        this.db.run(`
              INSERT OR REPLACE INTO content (
                id, category, language, title, content_data, metadata,
                version, last_updated, priority_score
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                            item.id,
                            item.category,
                            item.language,
                            '',
                            encryptedContent,
                            encryptedMetadata,
                            item.version,
                            item.lastUpdated.getTime(), // Use actual item timestamp
                            priorityScore
                        ], (err) => {
                            if (err) {
                                handleError(new Error(`Failed to store content item ${item.id}: ${err.message}`));
                            }
                            else {
                                // Update cache
                                this.cache.set(item.id, item);
                                handleComplete();
                            }
                        });
                    }
                    catch (error) {
                        handleError(new Error(`Failed to process content item ${item.id}: ${error}`));
                        break;
                    }
                }
            });
        });
    }
    /**
     * Retrieve content based on query parameters
     */
    async retrieveContent(query) {
        await this.initialize();
        // Check cache first for specific IDs
        if (query.keywords && query.keywords.length === 1 && !query.keywords[0].includes(' ')) {
            const cached = this.cache.get(query.keywords[0]);
            if (cached) {
                await this.updateAccessStats(cached.id);
                return [cached];
            }
        }
        return new Promise((resolve, reject) => {
            let sql = 'SELECT * FROM content WHERE 1=1';
            const params = [];
            // Build query conditions
            if (query.category) {
                sql += ' AND category = ?';
                params.push(query.category);
            }
            if (query.language) {
                sql += ' AND language = ?';
                params.push(query.language);
            }
            if (query.keywords && query.keywords.length > 0) {
                // Simple keyword search in content_data (which contains the encrypted content)
                // For a proper implementation, we'd need to decrypt and search, but for now
                // let's search in the ID and other unencrypted fields
                sql += ' AND (id LIKE ?';
                const searchTerm = `%${query.keywords.join('%')}%`;
                params.push(searchTerm);
                // Also search in category if it matches
                for (const keyword of query.keywords) {
                    if (Object.values(enums_1.InformationCategory).includes(keyword)) {
                        sql += ' OR category = ?';
                        params.push(keyword);
                    }
                }
                sql += ')';
            }
            // Order by priority and access patterns
            sql += ' ORDER BY priority_score DESC, access_count DESC, last_updated DESC';
            if (query.limit) {
                sql += ' LIMIT ?';
                params.push(query.limit);
            }
            this.db.all(sql, params, async (err, rows) => {
                if (err) {
                    reject(new Error(`Failed to retrieve content: ${err.message}`));
                    return;
                }
                try {
                    const results = [];
                    for (const row of rows) {
                        const item = await this.decryptContentItem(row);
                        results.push(item);
                        // Cache the item
                        this.cache.set(item.id, item);
                        // Update access stats (non-blocking)
                        this.updateAccessStats(item.id).catch(() => {
                            // Ignore access stats update errors
                        });
                    }
                    resolve(results);
                }
                catch (error) {
                    reject(new Error(`Failed to decrypt content: ${error}`));
                }
            });
        });
    }
    /**
     * Update existing content items
     */
    async updateContent(updates) {
        await this.initialize();
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                this.db.run('BEGIN TRANSACTION');
                let completed = 0;
                let hasError = false;
                const handleComplete = () => {
                    completed++;
                    if (completed === updates.length && !hasError) {
                        this.db.run('COMMIT', (err) => {
                            if (err) {
                                reject(new Error(`Failed to commit updates: ${err.message}`));
                            }
                            else {
                                resolve();
                            }
                        });
                    }
                };
                const handleError = (error) => {
                    if (!hasError) {
                        hasError = true;
                        this.db.run('ROLLBACK');
                        reject(error);
                    }
                };
                for (const update of updates) {
                    if (update.operation === 'delete') {
                        this.db.run('DELETE FROM content WHERE id = ?', [update.id], (err) => {
                            if (err) {
                                handleError(new Error(`Failed to delete content ${update.id}: ${err.message}`));
                            }
                            else {
                                this.cache.del(update.id);
                                handleComplete();
                            }
                        });
                    }
                    else if (update.content) {
                        // For create/update operations, handle inline without nested transactions
                        try {
                            const item = update.content;
                            const compressedContent = LZString.compress(JSON.stringify(item.content));
                            const encryptedContent = this.encrypt(compressedContent);
                            const metadataStr = JSON.stringify(item.metadata);
                            const encryptedMetadata = this.encrypt(metadataStr);
                            const priorityScore = this.calculatePriorityScore(item);
                            const now = Date.now();
                            this.db.run(`
                INSERT OR REPLACE INTO content (
                  id, category, language, title, content_data, metadata,
                  version, last_updated, priority_score
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
              `, [
                                item.id,
                                item.category,
                                item.language,
                                '',
                                encryptedContent,
                                encryptedMetadata,
                                item.version,
                                item.lastUpdated.getTime(), // Use actual lastUpdated time
                                priorityScore
                            ], (err) => {
                                if (err) {
                                    handleError(new Error(`Failed to update content ${item.id}: ${err.message}`));
                                }
                                else {
                                    this.cache.set(item.id, item);
                                    handleComplete();
                                }
                            });
                        }
                        catch (error) {
                            handleError(new Error(`Failed to process update for ${update.id}: ${error}`));
                        }
                    }
                    else {
                        handleComplete();
                    }
                }
            });
        });
    }
    /**
     * Clean up old content based on retention policy
     */
    async cleanupOldContent(retentionPolicy) {
        await this.initialize();
        const now = Date.now();
        const maxAgeMs = retentionPolicy.maxAge * 24 * 60 * 60 * 1000;
        return new Promise((resolve, reject) => {
            // First check if cleanup is needed
            this.getStorageStats().then(stats => {
                if (stats.usedSpace <= retentionPolicy.maxSize) {
                    resolve(); // No cleanup needed
                    return;
                }
                this.db.serialize(() => {
                    this.db.run('BEGIN TRANSACTION');
                    // Remove old content (except priority categories)
                    let sql = 'DELETE FROM content WHERE last_updated < ?';
                    let params = [now - maxAgeMs];
                    if (retentionPolicy.priorityCategories.length > 0) {
                        const priorityPlaceholders = retentionPolicy.priorityCategories.map(() => '?').join(',');
                        sql += ` AND category NOT IN (${priorityPlaceholders})`;
                        params = [...params, ...retentionPolicy.priorityCategories];
                    }
                    this.db.run(sql, params, (err) => {
                        if (err) {
                            this.db.run('ROLLBACK');
                            reject(new Error(`Failed to cleanup old content: ${err.message}`));
                            return;
                        }
                        this.db.run('COMMIT', (commitErr) => {
                            if (commitErr) {
                                reject(new Error(`Failed to commit cleanup: ${commitErr.message}`));
                            }
                            else {
                                resolve();
                            }
                        });
                    });
                });
            }).catch(reject);
        });
    }
    /**
     * Get storage statistics
     */
    async getStorageStats() {
        await this.initialize();
        return new Promise((resolve, reject) => {
            this.db.get(`
        SELECT 
          COUNT(*) as contentCount,
          SUM(LENGTH(content_data) + LENGTH(metadata)) as usedSpace,
          MAX(last_updated) as lastUpdate
        FROM content
      `, (err, row) => {
                if (err) {
                    reject(new Error(`Failed to get storage stats: ${err.message}`));
                    return;
                }
                resolve({
                    totalSpace: 1024 * 1024 * 1024, // 1GB default
                    usedSpace: row?.usedSpace || 0,
                    contentCount: row?.contentCount || 0,
                    lastCleanup: new Date(0) // Simplified for now
                });
            });
        });
    }
    /**
     * Close the database connection
     */
    async close() {
        if (this.isClosed) {
            return; // Already closed
        }
        return new Promise((resolve, reject) => {
            this.db.close((err) => {
                if (err) {
                    reject(err);
                }
                else {
                    this.isClosed = true;
                    resolve();
                }
            });
        });
    }
    // Private helper methods
    generateEncryptionKey() {
        return crypto.randomBytes(32).toString('hex');
    }
    encrypt(text) {
        const key = crypto.createHash('sha256').update(this.encryptionKey).digest();
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return iv.toString('hex') + ':' + encrypted;
    }
    decrypt(encryptedText) {
        const key = crypto.createHash('sha256').update(this.encryptionKey).digest();
        const parts = encryptedText.split(':');
        const iv = Buffer.from(parts[0], 'hex');
        const encrypted = parts[1];
        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
    calculatePriorityScore(item) {
        let score = 0;
        // Category-based priority
        switch (item.category) {
            case enums_1.InformationCategory.HEALTHCARE:
                score += 10;
                break;
            case enums_1.InformationCategory.GOVERNMENT_SCHEMES:
                score += 8;
                break;
            case enums_1.InformationCategory.AGRICULTURE:
                score += 6;
                break;
            case enums_1.InformationCategory.EDUCATION:
                score += 4;
                break;
        }
        // Recency bonus
        const daysSinceUpdate = (Date.now() - item.lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
        score += Math.max(0, 5 - daysSinceUpdate);
        // Reliability bonus
        if (item.metadata?.reliability) {
            score += item.metadata.reliability * 2;
        }
        return score;
    }
    extractSearchableText(item) {
        // Extract searchable text from content
        let text = '';
        if (typeof item.content === 'string') {
            text = item.content;
        }
        else if (typeof item.content === 'object') {
            text = JSON.stringify(item.content);
        }
        // Add metadata tags
        if (item.metadata?.tags) {
            text += ' ' + item.metadata.tags.join(' ');
        }
        return text.substring(0, 10000); // Limit to 10KB
    }
    async decryptContentItem(row) {
        const decryptedContent = this.decrypt(row.content_data);
        const decompressedContent = LZString.decompress(decryptedContent);
        const content = JSON.parse(decompressedContent);
        const decryptedMetadata = this.decrypt(row.metadata);
        const metadata = JSON.parse(decryptedMetadata);
        return {
            id: row.id,
            category: row.category,
            language: row.language,
            content,
            metadata,
            version: row.version,
            lastUpdated: new Date(row.last_updated)
        };
    }
    async updateAccessStats(itemId) {
        const now = Date.now();
        return new Promise((resolve) => {
            this.db.run(`
        UPDATE content 
        SET access_count = access_count + 1, last_accessed = ?
        WHERE id = ?
      `, [now, itemId], () => {
                // Always resolve, even on error (non-critical)
                resolve();
            });
        });
    }
}
exports.OfflineStorage = OfflineStorage;
//# sourceMappingURL=OfflineStorageSimple.js.map