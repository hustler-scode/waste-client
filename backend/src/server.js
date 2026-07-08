import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import swaggerUi from 'swagger-ui-express'
import swaggerJsDoc from 'swagger-jsdoc'
import authRoutes from './routes/authRoutes.js'
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(helmet())
app.use(cors())
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/api/auth', authRoutes)
// Swagger Configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'WCMS - Waste Collection Management System API',
      version: '1.0.0',
      description: 'Backend API for WCMS Admin Portal',
      contact: {
        name: 'WCMS Team',
        email: 'team@wcms.edu.et'
      }
    },
    servers: [
      {
        url: `http://localhost:${PORT}`
      }
    ]
  },
  apis: ['./src/routes/*.js']
}

const swaggerDocs = swaggerJsDoc(swaggerOptions)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs))

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'WCMS Backend Running',
    time: new Date().toISOString()
  })
})

app.listen(PORT, () => {
  console.log(`✅ Backend running: http://localhost:${PORT}`)
  console.log(`📚 Docs: http://localhost:${PORT}/api-docs`)
})