import * as os from 'os'
import * as process from 'process'

import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { metrics, trace } from '@opentelemetry/api'

export default class SystemMetricsMiddleware {
  private static cpuMeter = metrics.getMeter('system-metrics').createHistogram('cpu_usage', {
    description: 'CPU usage percentage',
  })

  private static memoryMeter = metrics.getMeter('system-metrics').createHistogram('memory_usage', {
    description: 'Memory usage in bytes',
  })

  public async handle(_ctx: HttpContextContract, next: () => Promise<void>) {
    const span = trace.getActiveSpan()
    const startTime = process.hrtime()
    const startCpuUsage = process.cpuUsage()
    const startMemory = process.memoryUsage()

    if (span) {
      // Métricas do sistema no início
      span.setAttributes({
        'system.cpu_count': os.cpus().length,
        'system.platform': os.platform(),
        'system.arch': os.arch(),
        'system.load_avg_1m': os.loadavg()[0],
        'system.free_memory_mb': Math.round(os.freemem() / 1024 / 1024),
        'system.total_memory_mb': Math.round(os.totalmem() / 1024 / 1024),
        'process.uptime_seconds': Math.round(process.uptime()),
        'process.pid': process.pid,
        'process.memory_heap_used_mb': Math.round(startMemory.heapUsed / 1024 / 1024),
        'process.memory_heap_total_mb': Math.round(startMemory.heapTotal / 1024 / 1024),
        'process.memory_external_mb': Math.round(startMemory.external / 1024 / 1024),
        'process.memory_rss_mb': Math.round(startMemory.rss / 1024 / 1024),
      })
    }

    await next()

    if (span) {
      // Métricas após a requisição
      const endTime = process.hrtime(startTime)
      const endCpuUsage = process.cpuUsage(startCpuUsage)
      const endMemory = process.memoryUsage()

      const requestTimeMs = endTime[0] * 1000 + endTime[1] / 1000000
      const cpuUsagePercent = ((endCpuUsage.user + endCpuUsage.system) / 1000 / requestTimeMs) * 100

      span.setAttributes({
        'performance.request_time_ms': requestTimeMs,
        'performance.cpu_usage_percent': cpuUsagePercent,
        'performance.memory_delta_mb': Math.round(
          (endMemory.heapUsed - startMemory.heapUsed) / 1024 / 1024
        ),
        'performance.gc_triggered': endMemory.heapUsed < startMemory.heapUsed,
      })

      // Registra métricas
      SystemMetricsMiddleware.cpuMeter.record(cpuUsagePercent)
      SystemMetricsMiddleware.memoryMeter.record(endMemory.heapUsed)
    }
  }
}
