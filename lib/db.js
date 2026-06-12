// import mysql from 'mysql2/promise'

// const pool = mysql.createPool({
//   host:               process.env.DB_HOST     || 'localhost',
//   user:               process.env.DB_USER     || 'root',
//   password:           process.env.DB_PASS     || '',
//   database:           process.env.DB_NAME     || 'university_db',
//   waitForConnections: true,
//   connectionLimit:    10,
// })

// export default pool


// // Import the promise-based version of mysql2.
// // This allows us to use modern 'async/await' syntax instead of messy nested callbacks.
// import mysql from 'mysql2/promise'

// // Create a 'Connection Pool' rather than a single connection.
// // A pool manages a cluster of multiple active pipelines that can be reused over and over.
// const pool = mysql.createPool({
//   // The location of your database server.
//   // Checks your system environment variables first (.env); defaults to 'localhost' for local development.
//   host:               process.env.DB_HOST     || 'localhost',
  
//   // The username used to log into your MySQL instance (default for local development is usually 'root').
//   user:               process.env.DB_USER     || 'root',
  
//   // The password associated with that MySQL user (empty by default on local XAMPP/Wamp installations).
//   password:           process.env.DB_PASS     || '',
  
//   // The specific schema/database layout inside MySQL that this application is permitted to interact with.
//   database:           process.env.DB_NAME     || 'university_db',
  
//   // Traffic control setting: If true, when all 10 connections are currently busy handling queries,
//   // new incoming requests will queue up and wait rather than throwing an immediate connection error.
//   waitForConnections: true,
  
//   // The MAXIMUM number of simultaneous connection pipelines allowed to exist inside this pool.
//   // This means up to 10 database queries can run concurrently at the exact same fraction of a second.
//   connectionLimit:    10,
// })

// // Export the active pool instance so any API route files can import it and run queries:
// // e.g., await pool.query('SELECT * FROM students')
// export default pool