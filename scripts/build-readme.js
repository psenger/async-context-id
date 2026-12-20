const {join} = require('path')
const {writeFileSync, readFileSync} = require('fs')

const {generateMarkDownFile} = require('@psenger/markdown-fences')
const toc = require('markdown-toc')

const {generateThirdPartyNotices} = require('./generate-third-party-notices')
const StringReplacer = require('./string-replacer')
const {devDependencies, dependencies, version, description, homepage} = require('../package.json')

const PATHS = {
  root: join(__dirname, '..'),
  thirdPartyNotice: join(__dirname, '..', 'THIRD_PARTY_NOTICES.md'),
  readmeDraft: join(__dirname, '..', '.README.md'),
  readme: join(__dirname, '..', 'README.md'),
  sourceFiles: join(__dirname, '..', 'src', '*.js')
}

const generateReadme = async () => {
  await generateMarkDownFile(
    PATHS.readmeDraft,
    PATHS.readme,
    PATHS.root,
    [PATHS.sourceFiles],
    {'heading-depth': 3}
  )

  const markdown = readFileSync(PATHS.readme)

  const updatedMarkdown = new StringReplacer( toc.insert( markdown.toString() ) )
    .replace(/<!-- pkg.homepage -->/, homepage)
    .replace(/<!-- pkg.description -->/, description)
    .replace(/<!-- pkg.version -->/, version)
    .toString()

  await writeFileSync(PATHS.readme, updatedMarkdown, 'utf8')
}

const run = async () => {
  const devModulesDirectlyUsed = new Set(Object.keys(devDependencies || {}))
  const prodModulesDirectlyUsed = new Set(Object.keys(dependencies || {}))

  generateThirdPartyNotices(
    PATHS.root,
    devModulesDirectlyUsed,
    prodModulesDirectlyUsed,
    PATHS.thirdPartyNotice
  )

  await generateReadme()
}

// Error handling
run()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Error:', error)
    process.exit(1)
  })
