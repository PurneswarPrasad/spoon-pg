#!/usr/bin/env node

/**
 * SQLite to PostgreSQL Migration Script
 * 
 * This script helps migrate existing SQLite data to PostgreSQL.
 * Run this script after setting up your PostgreSQL database.
 */

const sqlite3 = require('sqlite3').verbose()
const { Pool } = require('pg')
const path = require('path')
require('dotenv').config()

// SQLite connection
const sqlitePath = path.join(__dirname, 'spoon.db')
const sqliteDb = new sqlite3.Database(sqlitePath)

// PostgreSQL connection
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
})

async function migrateData() {
  console.log('🚀 Starting SQLite to PostgreSQL migration...')
  
  try {
    // Check if SQLite database exists
    if (!require('fs').existsSync(sqlitePath)) {
      console.log('❌ SQLite database not found. Nothing to migrate.')
      return
    }

    // Check PostgreSQL connection
    const client = await pgPool.connect()
    console.log('✅ Connected to PostgreSQL')
    client.release()

    // Migrate users table
    console.log('📊 Migrating users...')
    const users = await getSqliteUsers()
    for (const user of users) {
      await insertPostgresUser(user)
    }
    console.log(`✅ Migrated ${users.length} users`)

    // Migrate spoon_history table
    console.log('📊 Migrating spoon history...')
    const history = await getSqliteHistory()
    for (const record of history) {
      await insertPostgresHistory(record)
    }
    console.log(`✅ Migrated ${history.length} history records`)

    console.log('🎉 Migration completed successfully!')
    console.log('💡 You can now delete the SQLite database file (spoon.db)')

  } catch (error) {
    console.error('❌ Migration failed:', error.message)
    process.exit(1)
  } finally {
    await pgPool.end()
    sqliteDb.close()
  }
}

function getSqliteUsers() {
  return new Promise((resolve, reject) => {
    sqliteDb.all('SELECT * FROM users', (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

function getSqliteHistory() {
  return new Promise((resolve, reject) => {
    sqliteDb.all('SELECT * FROM spoon_history', (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

async function insertPostgresUser(user) {
  const result = await pgPool.query(
    `INSERT INTO users (google_id, name, email, picture, created_at)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (google_id) DO UPDATE SET
       name = EXCLUDED.name,
       email = EXCLUDED.email,
       picture = EXCLUDED.picture`,
    [user.google_id, user.name, user.email, user.picture, user.created_at]
  )
  return result
}

async function insertPostgresHistory(record) {
  const result = await pgPool.query(
    `INSERT INTO spoon_history 
     (user_id, repo_url, repo_name, repo_owner, summary, technologies, insights, stars, forks, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      record.user_id,
      record.repo_url,
      record.repo_name,
      record.repo_owner,
      record.summary,
      record.technologies,
      record.insights,
      record.stars || 0,
      record.forks || 0,
      record.created_at
    ]
  )
  return result
}

// Run migration if this script is executed directly
if (require.main === module) {
  migrateData()
}

module.exports = { migrateData }
