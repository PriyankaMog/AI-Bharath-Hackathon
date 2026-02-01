"use strict";
/**
 * Offline Storage System Implementation
 * Handles local data storage with SQLite, encryption, and caching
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
const util_1 = require("util");
const enums_1 = require("../../types/enums");
class OfflineStorage {
    constructor(dbPath = './data/gramai.db', encryptionKey) {
        this.isInitialized = false;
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
        const runAsync = (0, util_1.promisify)(this.db.run.bind(this.db));
        try {
            // Create content table
            await runAsync(`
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
          priority_score REAL DEFAULT 0.0,
          is_encrypted INTEGER DEFAULT 1,
          compressed INTEGER DEFAULT 1
        )
      `);
            // Create indexes for better query performance
            await runAsync('CREATE INDEX IF NOT EXISTS idx_category ON content(category)');
            await runAsync('CREATE INDEX IF NOT EXISTS idx_language ON content(language)');
            await runAsync('CREATE INDEX IF NOT EXISTS idx_last_updated ON content(last_updated)');
            await runAsync('CREATE INDEX IF NOT EXISTS idx_priority ON content(priority_score DESC)');
            await runAsync('CREATE INDEX IF NOT EXISTS idx_access_count ON content(access_count DESC)');
            // Create full-text search table
            await runAsync(`
        CREATE VIRTUAL TABLE IF NOT EXISTS content_fts USING fts5(
          id,
          title,
          content_text,
          category,
          language
        )
      `);
            // Create storage stats table
            await runAsync(`
        CREATE TABLE IF NOT EXISTS storage_stats (
          id INTEGER PRIMARY KEY,
          total_items INTEGER DEFAULT 0,
          total_size INTEGER DEFAULT 0,
          last_cleanup INTEGER,
          created_at INTEGER DEFAULT (strftime('%s', 'now'))
        )
      `);
            this.isInitialized = true;
        }
        catch (error) {
            throw new Error(`Failed to initialize offline storage: ${error}`);
        }
    }
    /**
     * Store content items with encryption and compression
     */
    async storeContent(content) {
        await this.initialize();
        const now = Date.now();
        try {
            await new Promise((resolve, reject) => {
                this.db.run('BEGIN TRANSACTION', (err) => {
                    if (err)
                        reject(err);
                    else
                        resolve();
                });
            });
            for (const item of content) {
                // Compress and encrypt content
                const compressedContent = LZString.compress(JSON.stringify(item.content));
                const encryptedContent = this.encrypt(compressedContent);
                // Prepare metadata
                const metadataStr = JSON.stringify(item.metadata);
                const encryptedMetadata = this.encrypt(metadataStr);
                // Calculate priority score based on category and metadata
                const priorityScore = this.calculatePriorityScore(item);
                // Insert or update content
                await new Promise((resolve, reject) => {
                    this.db.run(`
            INSERT OR REPLACE INTO content (
              id, category, language, title, content_data, metadata,
              version, last_updated, priority_score, is_encrypted, compressed
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
          `, [
                        item.id,
                        item.category,
                        item.language,
                        item.metadata?.title || '',
                        encryptedContent,
                        encryptedMetadata,
                        item.version,
                        now,
                        priorityScore
                    ], (err) => {
                        if (err)
                            reject(err);
                        else
                            resolve();
                    });
                });
                // Update full-text search index
                const searchableText = this.extractSearchableText(item);
                await new Promise((resolve, reject) => {
                    this.db.run(`
            INSERT OR REPLACE INTO content_fts (
              id, title, content_text, category, language
            ) VALUES (?, ?, ?, ?, ?)
          `, [
                        item.id,
                        item.metadata?.title || '',
                        searchableText,
                        item.category,
                        item.language
                    ], (err) => {
                        if (err)
                            reject(err);
                        else
                            resolve();
                    });
                });
                // Update cache
                this.cache.set(item.id, item);
            }
            await new Promise((resolve, reject) => {
                this.db.run('COMMIT', (err) => {
                    if (err)
                        reject(err);
                    else
                        resolve();
                });
            });
            await this.updateStorageStats();
        }
        catch (error) {
            await new Promise((resolve) => {
                this.db.run('ROLLBACK', () => resolve());
            });
            throw new Error(`Failed to store content: ${error}`);
        }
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
        const allAsync = (0, util_1.promisify)(this.db.all.bind(this.db));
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
            // Use full-text search for keywords
            const ftsQuery = query.keywords.join(' OR ');
            sql = `
        SELECT c.* FROM content c
        JOIN content_fts fts ON c.id = fts.id
        WHERE fts MATCH ?
      `;
            params.unshift(ftsQuery);
            // Add additional filters
            if (query.category) {
                sql += ' AND c.category = ?';
                params.push(query.category);
            }
            if (query.language) {
                sql += ' AND c.language = ?';
                params.push(query.language);
            }
        }
        // Order by priority and access patterns
        sql += ' ORDER BY priority_score DESC, access_count DESC, last_updated DESC';
        if (query.limit) {
            sql += ' LIMIT ?';
            params.push(query.limit);
        }
        try {
            const rows = await allAsync(sql, params);
            const results = [];
            for (const row of rows) {
                const item = await this.decryptContentItem(row);
                results.push(item);
                // Cache the item
                this.cache.set(item.id, item);
                // Update access stats
                await this.updateAccessStats(item.id);
            }
            return results;
        }
        catch (error) {
            throw new Error(`Failed to retrieve content: ${error}`);
        }
    }
    /**
     * Update existing content items
     */
    async updateContent(updates) {
        await this.initialize();
        const runAsync = (0, util_1.promisify)(this.db.run.bind(this.db));
        try {
            await runAsync('BEGIN TRANSACTION');
            for (const update of updates) {
                if (update.operation === 'delete') {
                    await runAsync('DELETE FROM content WHERE id = ?', [update.id]);
                    await runAsync('DELETE FROM content_fts WHERE id = ?', [update.id]);
                    this.cache.del(update.id);
                }
                else {
                    // For create/update operations, we need the full content item
                    if (update.content) {
                        await this.storeContent([update.content]);
                    }
                }
            }
            await runAsync('COMMIT');
            await this.updateStorageStats();
        }
        catch (error) {
            await runAsync('ROLLBACK');
            throw new Error(`Failed to update content: ${error}`);
        }
    }
    /**
     * Clean up old content based on retention policy
     */
    async cleanupOldContent(retentionPolicy) {
        await this.initialize();
        const runAsync = (0, util_1.promisify)(this.db.run.bind(this.db));
        const allAsync = (0, util_1.promisify)(this.db.all.bind(this.db));
        const now = Date.now();
        const maxAgeMs = retentionPolicy.maxAge * 24 * 60 * 60 * 1000;
        try {
            // Get current storage stats
            const stats = await this.getStorageStats();
            if (stats.usedSpace <= retentionPolicy.maxSize) {
                return; // No cleanup needed
            }
            await runAsync('BEGIN TRANSACTION');
            // First, remove content older than maxAge (except priority categories)
            const priorityCategoriesStr = retentionPolicy.priorityCategories
                .map(() => '?').join(',');
            if (priorityCategoriesStr) {
                await runAsync(`
          DELETE FROM content 
          WHERE last_updated < ? 
          AND category NOT IN (${priorityCategoriesStr})
        `, [now - maxAgeMs, ...retentionPolicy.priorityCategories]);
            }
            // If still over limit, remove least accessed content
            const remainingStats = await this.getStorageStats();
            if (remainingStats.usedSpace > retentionPolicy.maxSize) {
                const itemsToRemove = await allAsync(`
          SELECT id FROM content 
          ORDER BY access_count ASC, last_accessed ASC 
          LIMIT ?
        `, [Math.ceil(remainingStats.contentCount * 0.1)]); // Remove 10% of least accessed
                for (const item of itemsToRemove) {
                    await runAsync('DELETE FROM content WHERE id = ?', [item.id]);
                    await runAsync('DELETE FROM content_fts WHERE id = ?', [item.id]);
                    this.cache.del(item.id);
                }
            }
            await runAsync('COMMIT');
            await this.updateStorageStats();
        }
        catch (error) {
            await runAsync('ROLLBACK');
            throw new Error(`Failed to cleanup old content: ${error}`);
        }
    }
    /**
     * Get storage statistics
     */
    async getStorageStats() {
        await this.initialize();
        const getAsync = (0, util_1.promisify)(this.db.get.bind(this.db));
        try {
            const stats = await getAsync(`
        SELECT 
          COUNT(*) as contentCount,
          SUM(LENGTH(content_data) + LENGTH(metadata)) as usedSpace,
          MAX(last_updated) as lastUpdate
        FROM content
      `);
            const lastCleanup = await getAsync(`
        SELECT last_cleanup FROM storage_stats 
        ORDER BY created_at DESC LIMIT 1
      `);
            return {
                totalSpace: 1024 * 1024 * 1024, // 1GB default
                usedSpace: stats.usedSpace || 0,
                contentCount: stats.contentCount || 0,
                lastCleanup: lastCleanup?.last_cleanup ? new Date(lastCleanup.last_cleanup) : new Date(0)
            };
        }
        catch (error) {
            throw new Error(`Failed to get storage stats: ${error}`);
        }
    }
    /**
     * Close the database connection
     */
    async close() {
        return new Promise((resolve, reject) => {
            this.db.close((err) => {
                if (err) {
                    reject(err);
                }
                else {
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
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return iv.toString('hex') + ':' + encrypted;
    }
    decrypt(encryptedText) {
        const parts = encryptedText.split(':');
        const iv = Buffer.from(parts[0], 'hex');
        const encrypted = parts[1];
        const decipher = crypto.createDecipher('aes-256-cbc', this.encryptionKey);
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
        return text.substring(0, 10000); // Limit to 10KB for FTS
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
        const runAsync = (0, util_1.promisify)(this.db.run.bind(this.db));
        const now = Date.now();
        try {
            await runAsync(`
        UPDATE content 
        SET access_count = access_count + 1, last_accessed = ?
        WHERE id = ?
      `, [now, itemId]);
        }
        catch (error) {
            // Non-critical error, log but don't throw
            console.warn(`Failed to update access stats for ${itemId}:`, error);
        }
    }
    async updateStorageStats() {
        const runAsync = (0, util_1.promisify)(this.db.run.bind(this.db));
        const getAsync = (0, util_1.promisify)(this.db.get.bind(this.db));
        try {
            const stats = await getAsync(`
        SELECT COUNT(*) as count, SUM(LENGTH(content_data) + LENGTH(metadata)) as size
        FROM content
      `);
            await runAsync(`
        INSERT INTO storage_stats (total_items, total_size, last_cleanup)
        VALUES (?, ?, ?)
      `, [stats.count, stats.size, Date.now()]);
        }
        catch (error) {
            console.warn('Failed to update storage stats:', error);
        }
    }
}
exports.OfflineStorage = OfflineStorage;
//# sourceMappingURL=OfflineStorage.js.map