import { LRUCache } from 'lru-cache'

export interface RateLimitOptions {
  interval: number
  uniqueTokenPerInterval?: number
  limit: number
}

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

export class RateLimiter {
  private tokenCache: LRUCache<string, number[]>
  private options: Required<RateLimitOptions>

  constructor(options: RateLimitOptions) {
    this.options = {
      uniqueTokenPerInterval: 500,
      ...options,
    }

    this.tokenCache = new LRUCache({
      max: this.options.uniqueTokenPerInterval,
      ttl: this.options.interval,
    })
  }

  check(identifier: string): RateLimitResult {
    const now = Date.now()
    const tokenCount = this.tokenCache.get(identifier) || []

    const validTokens = tokenCount.filter(
      (timestamp) => now - timestamp < this.options.interval,
    )

    const isAllowed = validTokens.length < this.options.limit

    if (isAllowed) {
      validTokens.push(now)
      this.tokenCache.set(identifier, validTokens)
    }

    const oldestToken = validTokens[0] || now
    const reset = oldestToken + this.options.interval

    return {
      success: isAllowed,
      limit: this.options.limit,
      remaining: Math.max(0, this.options.limit - validTokens.length),
      reset: Math.ceil(reset / 1000), 
    }
  }

  async checkAndThrow(identifier: string): Promise<void> {
    const result = this.check(identifier)
    if (!result.success) {
      const error = new Error('Rate limit exceeded')
        ; (error as any).status = 429
        ; (error as any).headers = {
          'X-RateLimit-Limit': result.limit.toString(),
          'X-RateLimit-Remaining': result.remaining.toString(),
          'X-RateLimit-Reset': result.reset.toString(),
          'Retry-After': Math.ceil(
            (result.reset * 1000 - Date.now()) / 1000,
          ).toString(),
        }
      throw error
    }
  }
}

export const rateLimiters = {
  strict: new RateLimiter({
    interval: 60 * 1000,
    limit: 40,
  }),

  standard: new RateLimiter({
    interval: 60 * 1000,
    limit: 80,
  }),

  relaxed: new RateLimiter({
    interval: 60 * 1000,
    limit: 120,
  }),

}

export function getClientIdentifier(request: Request): string {

  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const cfConnectingIp = request.headers.get('cf-connecting-ip')

  const ip =
    forwarded?.split(',')[0] ||
    realIp ||
    cfConnectingIp ||
    'unknown'

  return ip
}
