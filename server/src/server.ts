import { createApp } from './app.js'
import { connectDatabase } from './config/database.js'
import { assertValidProductionEnv, env } from './config/env.js'

async function startServer() {
  assertValidProductionEnv()
  await connectDatabase()

  const app = createApp()
  app.listen(env.port, () => {
    console.log(`NutriLens API listening on http://127.0.0.1:${env.port}`)
  })
}

startServer().catch((err) => {
  console.error('Failed to start NutriLens server:', err)
  process.exit(1)
})
