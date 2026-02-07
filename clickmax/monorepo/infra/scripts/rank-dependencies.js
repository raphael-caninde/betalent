#!/usr/bin/env node

const fs = require('node:fs')
const path = require('node:path')

/**
 * Get async iterator for package.json files in the monorepo, excluding node_modules
 */
function getPackageJsonFiles() {
  const pattern = '**/package.json'
  const options = {
    ignore: ['**/node_modules/**', '**/dist/**', '**/build/**'],
    cwd: path.join(__dirname, '../..'),
    absolute: true,
  }

  return fs.promises.glob(pattern, options)
}

/**
 * Parse a package.json file and extract dependencies
 */
function parsePackageJson(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8')
    const pkg = JSON.parse(content)

    const dependencies = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
      ...pkg.peerDependencies,
      ...pkg.optionalDependencies,
    }

    return {
      filePath,
      packageName: pkg.name,
      dependencies,
    }
  } catch (error) {
    console.error(`Error parsing ${filePath}:`, error.message)
    return null
  }
}

/**
 * Check if a dependency version uses catalog syntax
 */
function usesCatalog(version) {
  return typeof version === 'string' && version.startsWith('catalog:')
}

/**
 * Process a single package and update dependency usage map
 */
function processSinglePackage(pkg, dependencyUsage) {
  if (!pkg) return

  Object.entries(pkg.dependencies).forEach(([name, version]) => {
    if (!usesCatalog(version)) {
      if (!dependencyUsage.has(name)) {
        dependencyUsage.set(name, {
          count: 0,
          versions: new Set(),
          usedIn: [],
        })
      }

      const dep = dependencyUsage.get(name)
      dep.count++
      dep.versions.add(version)
      dep.usedIn.push({
        package: pkg.packageName || path.basename(path.dirname(pkg.filePath)),
        version,
        filePath: pkg.filePath,
      })
    }
  })
}

/**
 * Rank dependencies by usage count
 */
function rankDependencies(dependencyUsage) {
  return Array.from(dependencyUsage.entries())
    .map(([name, data]) => ({
      name,
      count: data.count,
      versions: Array.from(data.versions),
      usedIn: data.usedIn,
      hasVersionMismatch: data.versions.size > 1,
    }))
    .sort((a, b) => {
      // Sort by count descending, then by name ascending
      if (b.count !== a.count) {
        return b.count - a.count
      }
      return a.name.localeCompare(b.name)
    })
}

/**
 * Generate report
 */
function generateReport(rankedDependencies) {
  // Summary stats
  const _totalUsages = rankedDependencies.reduce((sum, dep) => sum + dep.count, 0)
  const _withVersionMismatches = rankedDependencies.filter((dep) => dep.hasVersionMismatch).length

  rankedDependencies.slice(0, 20).forEach((dep, _index) => {
    const _versionInfo = dep.hasVersionMismatch
      ? `⚠️  ${dep.versions.length} versions: ${dep.versions.join(', ')}`
      : `✅ ${dep.versions[0]}`
  })

  if (rankedDependencies.length > 20) {
  }

  // Dependencies with version mismatches
  const mismatched = rankedDependencies.filter((dep) => dep.hasVersionMismatch)
  if (mismatched.length > 0) {
    mismatched.slice(0, 10).forEach((dep) => {
      dep.usedIn.forEach((usage) => {
        const _relativePath = path.relative(process.cwd(), usage.filePath)
      })
    })
  }
}

/**
 * Main function
 */
async function main() {
  try {
    const packageJsonIterator = getPackageJsonFiles()
    const dependencyUsage = new Map()
    let _fileCount = 0

    // Process files one by one from the async iterator
    for await (const filePath of packageJsonIterator) {
      _fileCount++
      const pkg = parsePackageJson(filePath)
      processSinglePackage(pkg, dependencyUsage)
    }

    const rankedDependencies = rankDependencies(dependencyUsage)
    generateReport(rankedDependencies)

    // Optionally write detailed JSON report
    if (process.argv.includes('--json')) {
      const reportPath = path.join(__dirname, 'dependency-usage-report.json')
      fs.writeFileSync(
        reportPath,
        JSON.stringify(
          {
            summary: {
              totalDependencies: rankedDependencies.length,
              totalUsages: rankedDependencies.reduce((sum, dep) => sum + dep.count, 0),
              withVersionMismatches: rankedDependencies.filter((dep) => dep.hasVersionMismatch)
                .length,
            },
            dependencies: rankedDependencies,
          },
          null,
          2,
        ),
      )
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

if (require.main === module) {
  main()
}

module.exports = {
  getPackageJsonFiles,
  parsePackageJson,
  processSinglePackage,
  rankDependencies,
}
