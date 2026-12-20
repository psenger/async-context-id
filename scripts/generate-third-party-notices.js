const { join } = require('path')
const { readFileSync, writeFileSync } = require('fs')

const normalizeRepositoryUrl = (repository, homepage) => {
  const raw = typeof repository === 'string' ? repository : repository?.url
  if (!raw) {
    return homepage || ''
  }
  const normalized = raw
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^ssh:\/\/git@github\.com\//, 'https://github.com/')
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/^github:/, 'https://github.com/')
    .replace(/\.git$/, '')

  if (/^[^/:]+\/[^/:]+$/.test(normalized)) {
    return `https://github.com/${normalized}`
  }

  return normalized
}

const normalizeLicense = (pkg) => {
  if (typeof pkg.license === 'string') {
    return pkg.license
  }
  if (pkg.license && typeof pkg.license.type === 'string') {
    return pkg.license.type
  }
  if (Array.isArray(pkg.licenses) && pkg.licenses.length) {
    return pkg.licenses.map((l) => (typeof l === 'string' ? l : l.type)).filter(Boolean).join(', ')
  }
  return 'UNKNOWN'
}

const readPackageMeta = (rootDir, moduleName) => {
  const pkgPath = join(rootDir, 'node_modules', moduleName, 'package.json')
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  return {
    name: moduleName,
    repository: normalizeRepositoryUrl(pkg.repository, pkg.homepage),
    licenses: normalizeLicense(pkg)
  }
}

const createItemTemplate = ({ name, repository, licenses }) =>
  `\n- [${name}](${repository}) - ${licenses} License`

const createTemplate = (
  depth = 0,
  { dependencies = [], developmentDependencies = [] } = {
    dependencies: [],
    developmentDependencies: []
  }
) => `
${'#'.repeat(depth)} Acknowledgments

This project directly uses the following open-source packages:

${'#'.repeat(depth)}# Dependencies
${dependencies.length ? dependencies.map(createItemTemplate).join('') : '\n- None'}

${'#'.repeat(depth)}# Development Dependencies
${developmentDependencies.length ? developmentDependencies.map(createItemTemplate).join('') : '\n- None'}
`

const generateThirdPartyNotices = (rootDir, devModules, prodModules, outputFile) => {
  const dependencies = [...prodModules]
    .sort()
    .map((name) => readPackageMeta(rootDir, name))
  const developmentDependencies = [...devModules]
    .sort()
    .map((name) => readPackageMeta(rootDir, name))

  const results = { dependencies, developmentDependencies }
  writeFileSync(outputFile, createTemplate(2, results), { encoding: 'utf8' })
  return results
}

module.exports = { generateThirdPartyNotices }
