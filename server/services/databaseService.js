const { Pool } = require('pg')
require('dotenv').config()

class DatabaseService {
  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })
    
    this.init()
  }

  async init() {
    try {
      // Test connection
      const client = await this.pool.connect()
      console.log('Connected to PostgreSQL database')
      client.release()
      
      // Create tables
      await this.createTables()
    } catch (error) {
      console.error('Error connecting to PostgreSQL:', error.message)
      throw error
    }
  }

  async createTables() {
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        google_id VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        picture TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    const createSpoonHistoryTable = `
      CREATE TABLE IF NOT EXISTS spoon_history (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        repo_url TEXT NOT NULL,
        repo_name VARCHAR(255) NOT NULL,
        repo_owner VARCHAR(255) NOT NULL,
        summary TEXT,
        technologies TEXT,
        insights TEXT,
        stars INTEGER DEFAULT 0,
        forks INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `

    try {
      await this.pool.query(createUsersTable)
      await this.pool.query(createSpoonHistoryTable)
      console.log('Database tables created successfully')
    } catch (error) {
      console.error('Error creating tables:', error.message)
      throw error
    }
  }

  // User management
  async createUser(userData) {
    const { google_id, name, email, picture } = userData
    
    try {
      // First check if user exists
      const checkResult = await this.pool.query(
        'SELECT * FROM users WHERE google_id = $1',
        [google_id]
      )

      if (checkResult.rows.length > 0) {
        // User exists, update their info and return
        const updateResult = await this.pool.query(
          `UPDATE users SET name = $1, email = $2, picture = $3
           WHERE google_id = $4 RETURNING *`,
          [name, email, picture, google_id]
        )
        return updateResult.rows[0]
      } else {
        // User doesn't exist, create new user
        const insertResult = await this.pool.query(
          `INSERT INTO users (google_id, name, email, picture)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [google_id, name, email, picture]
        )
        return insertResult.rows[0]
      }
    } catch (error) {
      console.error('Error in createUser:', error.message)
      throw error
    }
  }

  async getUserByGoogleId(googleId) {
    try {
      const result = await this.pool.query(
        'SELECT * FROM users WHERE google_id = $1',
        [googleId]
      )
      return result.rows[0] || null
    } catch (error) {
      console.error('Error in getUserByGoogleId:', error.message)
      throw error
    }
  }

  async getUserById(userId) {
    try {
      const result = await this.pool.query(
        'SELECT * FROM users WHERE id = $1',
        [userId]
      )
      return result.rows[0] || null
    } catch (error) {
      console.error('Error in getUserById:', error.message)
      throw error
    }
  }

  // Spoon history management
  async saveSpoonHistory(userId, spoonData) {
    const {
      repo_url,
      repo_name,
      repo_owner,
      summary,
      technologies,
      insights,
      stars,
      forks
    } = spoonData

    try {
      const result = await this.pool.query(
        `INSERT INTO spoon_history 
         (user_id, repo_url, repo_name, repo_owner, summary, technologies, insights, stars, forks)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [
          userId,
          repo_url,
          repo_name,
          repo_owner,
          summary,
          JSON.stringify(technologies),
          JSON.stringify(insights),
          stars || 0,
          forks || 0
        ]
      )
      
      const row = result.rows[0]
      return {
        ...row,
        technologies: row.technologies ? JSON.parse(row.technologies) : [],
        insights: row.insights ? JSON.parse(row.insights) : {}
      }
    } catch (error) {
      console.error('Error in saveSpoonHistory:', error.message)
      throw error
    }
  }

  async getSpoonHistory(userId, page = 1, limit = 5) {
    try {
      const offset = (page - 1) * limit
      
      // Get total count
      const countResult = await this.pool.query(
        'SELECT COUNT(*) as total FROM spoon_history WHERE user_id = $1',
        [userId]
      )
      
      const total = parseInt(countResult.rows[0].total)
      const totalPages = Math.ceil(total / limit)

      // Get paginated results
      const result = await this.pool.query(
        `SELECT * FROM spoon_history 
         WHERE user_id = $1 
         ORDER BY created_at DESC 
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      )

      // Parse JSON fields
      const history = result.rows.map(row => ({
        ...row,
        technologies: row.technologies ? JSON.parse(row.technologies) : [],
        insights: row.insights ? JSON.parse(row.insights) : {}
      }))

      return {
        history,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: total,
          itemsPerPage: limit,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    } catch (error) {
      console.error('Error in getSpoonHistory:', error.message)
      throw error
    }
  }

  async getSpoonById(spoonId, userId) {
    try {
      const result = await this.pool.query(
        'SELECT * FROM spoon_history WHERE id = $1 AND user_id = $2',
        [spoonId, userId]
      )
      
      if (result.rows.length === 0) {
        return null
      }
      
      const row = result.rows[0]
      return {
        ...row,
        technologies: row.technologies ? JSON.parse(row.technologies) : [],
        insights: row.insights ? JSON.parse(row.insights) : {}
      }
    } catch (error) {
      console.error('Error in getSpoonById:', error.message)
      throw error
    }
  }

  async deleteSpoon(spoonId, userId) {
    try {
      const result = await this.pool.query(
        'DELETE FROM spoon_history WHERE id = $1 AND user_id = $2',
        [spoonId, userId]
      )
      return { deleted: result.rowCount > 0 }
    } catch (error) {
      console.error('Error in deleteSpoon:', error.message)
      throw error
    }
  }

  async close() {
    try {
      await this.pool.end()
      console.log('Database connection closed')
    } catch (error) {
      console.error('Error closing database:', error.message)
    }
  }
}

module.exports = new DatabaseService()
