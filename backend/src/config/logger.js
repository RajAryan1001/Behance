import winston from 'winston'
import { isProd, isTest } from './env.js'

export const logger = winston.createLogger({
  level: isTest ? 'error' : isProd ? 'info' : 'debug',
  format: isProd
    ? winston.format.combine(winston.format.timestamp(), winston.format.errors({ stack: true }), winston.format.json())
    : winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: 'HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.printf(({ timestamp, level, message, stack }) => `${timestamp} ${level} ${stack || message}`),
      ),
  transports: [new winston.transports.Console()],
})

// Stream for morgan's HTTP access log
export const httpLogStream = { write: (line) => logger.http?.(line.trim()) ?? logger.info(line.trim()) }
