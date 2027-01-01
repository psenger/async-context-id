const {join} = require('path')
const { writeFileSync, readFileSync} = require('fs')

const { readContents, injectFileFencePosts, injectCodeFencePosts, injectToc } = require('@psenger/markdown-fences')
const toc = require('markdown-toc')

const { generateThirdPartyNotices } = require('./generate-third-party-notices')
const StringReplacer = require('./string-replacer')
const {devDependencies, dependencies, version, description, homepage} = require('../package.json')

const PATHS = {
  root: join(__dirname, '..'),
  thirdPartyNotice: join(__dirname, '..', 'THIRD_PARTY_NOTICES.md'),
  readmeDraft: join(__dirname, '..', '.README.md'),
  readme: join(__dirname, '..', 'docs', 'README.md'),
  sourceFiles: join(__dirname, '..', 'src', '*.js')
}

const compose = (...fns) => args => fns.reduce((p, f) => p.then(f), Promise.resolve(args))

const generateMarkDownFile = async (markdownFile, baseDir, indexes, options) => {
  const closureInjectFileFencePosts = (baseDir, options) => async (markdownContent) => injectFileFencePosts(markdownContent, baseDir, options);
  const closureInjectCodeFencePosts = (baseDir, options) => async (markdownContent) => injectCodeFencePosts(markdownContent, baseDir, options);
  return await compose(
    readContents,
    closureInjectFileFencePosts(baseDir, options),
    closureInjectCodeFencePosts(baseDir, options),
    injectToc
  )(markdownFile)
}

const generateReadme = async () => {

  const markdown = await generateMarkDownFile(
    PATHS.readmeDraft,
    PATHS.root,
    [PATHS.sourceFiles],
    {'heading-depth': 3}
  )
  const updatedMarkdown = toc.insert(
    new StringReplacer( markdown.toString() )
      .replace(/<!-- pkg.homepage -->/, homepage)
      .replace(/<!-- pkg.description -->/, description)
      .replace(/<!-- pkg\.version -->/, version)
      .replace(/<!-- pkg\.version -->/, version)
      .replace(/\.\/docs\/assets\//g, './assets/')
      .replace(/<!--START_SECTION:file:HOWITWORKS\.md-->[\s\S]*?<!--END_SECTION:file:HOWITWORKS\.md-->/g,'')
      .replace(/<!--START_SECTION:file:USAGE\.md-->[\s\S]*?<!--END_SECTION:file:USAGE\.md-->/g,'')
      .toString()
  )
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
